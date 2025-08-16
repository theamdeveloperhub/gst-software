import React from 'react'
import { stateName } from '../utils/gst'

export default function InvoicePreview({demo, s, totals}){
  const intra = s.bizState === s.custState
  return (
    <div style={{position:'relative'}}>
      {demo && <div className="invoice watermark"></div>}
      <div className="invoice">
        <div className="grid-2">
          <div>
            <h2>{s.bizName}</h2>
            <small>GSTIN: {s.bizGstin||'N/A'}</small><br/>
            <small>State: {stateName(s.bizState)} ({s.bizState})</small>
          </div>
          <div style={{textAlign:'right'}}>
            <strong>Invoice #:</strong> {s.invNo}<br/>
            <strong>Date:</strong> {s.invDate}
          </div>
        </div>
        <hr/>
        <div className="grid-2">
          <div>
            <strong>Billed To</strong><br/>
            {s.custName || 'Walk-in Customer'}<br/>
            {s.custGstin ? ('GSTIN: '+s.custGstin) : 'GSTIN: N/A'}<br/>
            <span className="muted">{stateName(s.custState)} ({s.custState})</span>
          </div>
          <div style={{textAlign:'right'}}>
            <strong>Supply Type:</strong> {intra?'Intra-State':'Inter-State'}
          </div>
        </div>
        <br/>
        <table className="table">
          <thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Unit</th><th>GST%</th><th>Amount</th></tr></thead>
          <tbody>
            {s.items.map((it, i)=>{
              const base = Number(it.qty||0)*Number(it.price||0)
              const inclusive = it.inclusive && Number(it.gst||0)>0
              const amount = inclusive ? base : base * (1 + Number(it.gst||0)/100)
              return (
                <tr key={it.id}>
                  <td>{i+1}</td>
                  <td>{it.desc} {it.hsn ? <div className="muted">HSN/SAC: {it.hsn}</div> : null}</td>
                  <td>{it.qty}</td>
                  <td>₹{Number(it.price).toFixed(2)}</td>
                  <td>{it.gst}%</td>
                  <td>₹{amount.toFixed(2)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="grid-2">
          <div>
            <div className="muted">Notes</div>
            <div>{s.invNotes || 'Thank you! Visit digiproductsolutions.com'}</div>
          </div>
          <div className="totals">
            <table className="table">
              <tbody>
                <tr><td>Sub-Total</td><td style={{textAlign:'right'}}>₹{totals.subTotal.toFixed(2)}</td></tr>
                <tr><td>Discount</td><td style={{textAlign:'right'}}>₹{totals.discount.toFixed(2)}</td></tr>
                {s.bizState===s.custState ? (<>
                  <tr><td>CGST</td><td style={{textAlign:'right'}}>₹{totals.cgst.toFixed(2)}</td></tr>
                  <tr><td>SGST</td><td style={{textAlign:'right'}}>₹{totals.sgst.toFixed(2)}</td></tr>
                </>) : (
                  <tr><td>IGST</td><td style={{textAlign:'right'}}>₹{totals.igst.toFixed(2)}</td></tr>
                )}
                <tr><td>Cess</td><td style={{textAlign:'right'}}>₹{totals.cess.toFixed(2)}</td></tr>
                <tr><td>Shipping</td><td style={{textAlign:'right'}}>₹{totals.shipping.toFixed(2)}</td></tr>
                <tr><td>Round-Off</td><td style={{textAlign:'right'}}>₹{totals.roundOff.toFixed(2)}</td></tr>
                <tr><td><strong>Grand Total</strong></td><td style={{textAlign:'right'}}><strong>₹{totals.grand.toFixed(2)}</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="muted">* This is a computer generated invoice from Digi Product Solutions.</div>
      </div>
    </div>
  )
}