import React, { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import LineItems from './components/LineItems.jsx'
import InvoicePreview from './components/InvoicePreview.jsx'
import { STATES, GST_RATES, calcLine, roundTo } from './utils/gst.js'

export default function App(){
  const [dark, setDark] = useState(true)
  useEffect(()=>{ document.documentElement.style.setProperty('--bg', dark ? '#0a0c10' : '#f7fbff') }, [dark])

  const urlParams = new URLSearchParams(window.location.search)
  const DEMO_MODE = urlParams.get('demo') === '1'

  const [items, setItems] = useState([
    { id:'init', desc:'GST Software License', hsn:'9983', qty:1, price:1000, gst:18, inclusive:false }
  ])

  const [form, setForm] = useState({
    bizName: 'Digi Product Solutions',
    bizGstin: '',
    bizState: '27',
    custName: '',
    custGstin: '',
    custState: '27',
    discountType: 'none',
    discountValue: 0,
    cessPercent: 0,
    shippingCharge: 0,
    roundMode: 'none',
    invNo: '',
    invDate: new Date().toISOString().slice(0,10),
    invNotes: '',
  })

  function setF(k, v){ setForm(prev => ({...prev, [k]: v})) }

  // recalculation
  const totals = useMemo(()=>{
    // per-line calculation and subtotal of "amount"
    let taxableTotal=0, gstTotal=0, subTotal=0
    items.forEach(it=>{
      const { taxable, gst, amount } = calcLine(it)
      taxableTotal += taxable
      gstTotal += gst
      subTotal += amount
    })

    // discount on taxable
    let disc = 0
    const dv = Number(form.discountValue||0)
    if (form.discountType==='percent') disc = taxableTotal*(dv/100)
    else if (form.discountType==='flat') disc = dv
    if (disc>taxableTotal) disc = taxableTotal
    const taxableAfter = taxableTotal - disc

    // proportionally reduce GST when discount applied
    const gstAfter = gstTotal * (taxableAfter/(taxableTotal||1))

    const intra = form.bizState === form.custState
    let cgst=0, sgst=0, igst=0
    if (intra) { cgst = gstAfter/2; sgst = gstAfter/2 } else { igst = gstAfter }

    const cess = taxableAfter * (Number(form.cessPercent||0)/100)
    const shipping = Number(form.shippingCharge||0)

    let grand = taxableAfter + gstAfter + cess + shipping
    const rounded = roundTo(grand, form.roundMode)
    const roundOff = rounded - grand

    return {
      subTotal, discount: -disc, cgst, sgst, igst, cess, shipping, roundOff, grand: rounded,
      kpiTaxable: taxableAfter, kpiGst: gstAfter, itemsCount: items.length
    }
  }, [items, form])

  // persist draft
  function saveDraft(){
    const state = { ...form, items }
    localStorage.setItem('dps_gst_draft', JSON.stringify(state))
    alert('Saved locally.')
  }
  function loadDraft(){
    const s = localStorage.getItem('dps_gst_draft')
    if (!s) return alert('No draft found.')
    const obj = JSON.parse(s)
    setItems(obj.items||[])
    Object.keys(form).forEach(k => obj[k]!==undefined && setF(k, obj[k]))
  }
  function resetAll(){
    setItems([])
    setForm({
      bizName: 'Digi Product Solutions',
      bizGstin: '',
      bizState: '27',
      custName: '',
      custGstin: '',
      custState: '27',
      discountType: 'none',
      discountValue: 0,
      cessPercent: 0,
      shippingCharge: 0,
      roundMode: 'none',
      invNo: '',
      invDate: new Date().toISOString().slice(0,10),
      invNotes: '',
    })
  }

  const [showInvoice, setShowInvoice] = useState(false)
  function generateInvoice(){
    if (!form.invNo) setF('invNo', 'INV-' + Date.now().toString().slice(-6))
    if (!form.bizName) return alert('Enter your Business Name')
    if (!items.length) return alert('Add at least one item')
    setShowInvoice(true)
  }

  useEffect(()=>{
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', ()=> navigator.serviceWorker.register('/sw.js'))
    }
  }, [])

  return (
    <div>
      {DEMO_MODE && <div className="demo-watermark"></div>}
      {DEMO_MODE && <div className="demo-stamp">DEMO MODE</div>}
      <div className="container">
        <Header dark={dark} setDark={setDark} />

        <div className="grid">
          <div className="card">
            <h3 className="section-title">Business & Customer</h3>
            <div className="row">
              <div className="field">
                <label>Your Business Name</label>
                <input value={form.bizName} onChange={e=>setF('bizName', e.target.value)} placeholder="e.g., Digi Product Solutions"/>
              </div>
              <div className="field">
                <label>Your GSTIN</label>
                <input value={form.bizGstin} onChange={e=>setF('bizGstin', e.target.value)} placeholder="27AAACD1234F1Z5"/>
              </div>
              <div className="field">
                <label>State (Place of Supply)</label>
                <select value={form.bizState} onChange={e=>setF('bizState', e.target.value)}>
                  {STATES.map(s=> <option key={s.code} value={s.code}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div className="row">
              <div className="field">
                <label>Customer Name</label>
                <input value={form.custName} onChange={e=>setF('custName', e.target.value)} placeholder="e.g., Priyanka Enterprises"/>
              </div>
              <div className="field">
                <label>Customer GSTIN (optional)</label>
                <input value={form.custGstin} onChange={e=>setF('custGstin', e.target.value)} placeholder="27ABCDE1234F1Z5"/>
              </div>
              <div className="field">
                <label>Customer State</label>
                <select value={form.custState} onChange={e=>setF('custState', e.target.value)}>
                  {STATES.map(s=> <option key={s.code} value={s.code}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <LineItems items={items} setItems={setItems} />

            <table className="table" style={{marginTop:10}}>
              <tfoot>
                <tr><td colSpan={7} className="totals">Sub-Total</td><td id="subTotalCell">{totals.subTotal.toFixed(2)}</td></tr>
                <tr><td colSpan={7} className="totals">Discount</td><td id="discountCell">{totals.discount.toFixed(2)}</td></tr>
                {form.bizState===form.custState ? (<>
                  <tr><td colSpan={7} className="totals">CGST</td><td id="cgstCell">{totals.cgst.toFixed(2)}</td></tr>
                  <tr><td colSpan={7} className="totals">SGST</td><td id="sgstCell">{totals.sgst.toFixed(2)}</td></tr>
                </>) : (
                  <tr><td colSpan={7} className="totals">IGST</td><td id="igstCell">{totals.igst.toFixed(2)}</td></tr>
                )}
                <tr><td colSpan={7} className="totals">Cess</td><td id="cessCell">{totals.cess.toFixed(2)}</td></tr>
                <tr><td colSpan={7} className="totals">Shipping</td><td id="shippingCell">{totals.shipping.toFixed(2)}</td></tr>
                <tr><td colSpan={7} className="totals">Round-Off</td><td id="roundOffCell">{totals.roundOff.toFixed(2)}</td></tr>
                <tr><td colSpan={7} className="totals"><strong>Grand Total</strong></td><td id="grandTotalCell"><strong>{totals.grand.toFixed(2)}</strong></td></tr>
              </tfoot>
            </table>

            <div className="row" style={{marginTop:10}}>
              <div className="field">
                <label>Discount Type</label>
                <select value={form.discountType} onChange={e=>setF('discountType', e.target.value)}>
                  <option value="none">None</option>
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
              </div>
              <div className="field">
                <label>Discount Value</label>
                <input type="number" value={form.discountValue} onChange={e=>setF('discountValue', e.target.value)} />
              </div>
              <div className="field">
                <label>Cess (%)</label>
                <input type="number" value={form.cessPercent} onChange={e=>setF('cessPercent', e.target.value)} />
              </div>
              <div className="field">
                <label>Shipping (₹)</label>
                <input type="number" value={form.shippingCharge} onChange={e=>setF('shippingCharge', e.target.value)} />
              </div>
              <div className="field">
                <label>Round to nearest</label>
                <select value={form.roundMode} onChange={e=>setF('roundMode', e.target.value)}>
                  <option value="none">No Rounding</option>
                  <option value="rupee">Rupee (₹)</option>
                  <option value="paise">Paise (0.05)</option>
                </select>
              </div>
            </div>

            <div className="kpi" style={{marginTop:12}}>
              <div className="pill"><div className="label">Taxable Value</div><div className="value" id="kpiTaxable">{totals.kpiTaxable.toFixed(2)}</div></div>
              <div className="pill"><div className="label">Total GST</div><div className="value" id="kpiGst">{totals.kpiGst.toFixed(2)}</div></div>
              <div className="pill"><div className="label">Items</div><div className="value" id="kpiItems">{totals.itemsCount}</div></div>
            </div>

            <div className="bottom-sticky">
              <div><strong>Grand Total: ₹{totals.grand.toFixed(2)}</strong></div>
              <div className="controls">
                <button className="btn" onClick={generateInvoice}>Generate Invoice</button>
                <button className="btn ghost" onClick={saveDraft}>Save Draft</button>
                <button className="btn secondary" onClick={loadDraft}>Load Draft</button>
                <button className="btn danger" onClick={resetAll}>Reset All</button>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="section-title">Invoice Details & Demo</h3>
            <div className="row">
              <div className="field">
                <label>Invoice #</label>
                <input value={form.invNo} onChange={e=>setF('invNo', e.target.value)} placeholder="INV-1001"/>
              </div>
              <div className="field">
                <label>Date</label>
                <input type="date" value={form.invDate} onChange={e=>setF('invDate', e.target.value)} />
              </div>
              <div className="field">
                <label>Notes (appears on invoice)</label>
                <textarea value={form.invNotes} onChange={e=>setF('invNotes', e.target.value)} placeholder="Thank you for your business! Visit digiproductsolutions.com"></textarea>
              </div>
            </div>

            <div className="notice"><strong>Demo Mode:</strong> append <code>?demo=1</code> to the URL to enable demo (watermark + info note).</div>

            {showInvoice && <div style={{marginTop:12}}>
              <InvoicePreview demo={DEMO_MODE} s={{...form, items}} totals={totals} />
              <div className="controls" style={{marginTop:12}}>
                <button className="btn" onClick={()=>{ if (DEMO_MODE) alert('Demo mode: PDF will include watermark.'); window.print() }}>Print / Save PDF</button>
                <button className="btn ghost" onClick={async()=>{
                  const url = new URL(window.location.href); url.searchParams.set('demo', DEMO_MODE?'1':'0')
                  try{ await navigator.clipboard.writeText(url.toString()); alert('Share link copied!') }catch{ alert('Link: '+url.toString()) }
                }}>Share Link</button>
              </div>
            </div>}
          </div>
        </div>

        <div className="footer">
          © {new Date().getFullYear()} Digi Product Solutions • <a href="https://digiproductsolutions.com">digiproductsolutions.com</a> • Support: support@digiproductsolutions.com
        </div>
      </div>
    </div>
  )
}