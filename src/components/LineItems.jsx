import React from 'react'
import { GST_RATES } from '../utils/gst'

export default function LineItems({items, setItems}){
  function addItem(data={}){
    const id = Date.now() + Math.random().toString(36).slice(2,7)
    setItems([...items, { id, desc:'', hsn:'', qty:1, price:0, gst:18, inclusive:false, ...data }])
  }
  function update(id, k, v){
    setItems(items.map(it => it.id===id ? { ...it, [k]: v } : it))
  }
  function remove(id){ setItems(items.filter(it=>it.id!==id)) }
  function clear(){ setItems([]) }

  return (
    <div>
      <h3 className="section-title">Line Items</h3>
      <div className="controls">
        <button className="btn" onClick={()=>addItem({gst:18})}>+ Add Item</button>
        <button className="btn secondary" onClick={clear}>Clear</button>
      </div>
      <div style={{overflow:'auto', marginTop:10}}>
        <table className="table" id="itemsTable">
          <thead>
            <tr>
              <th>#</th><th>Description</th><th>HSN/SAC</th><th>Qty</th>
              <th>Unit Price</th><th>GST%</th><th>Inclusive?</th><th>Amount</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx)=> (
              <tr key={it.id}>
                <td data-label="#">{idx+1}</td>
                <td data-label="Description"><input value={it.desc} onChange={e=>update(it.id,'desc', e.target.value)} /></td>
                <td data-label="HSN/SAC"><input value={it.hsn} onChange={e=>update(it.id,'hsn', e.target.value)} /></td>
                <td data-label="Qty"><input type="number" min="0" step="0.01" value={it.qty} onChange={e=>update(it.id,'qty', parseFloat(e.target.value||0))} /></td>
                <td data-label="Unit Price"><input type="number" min="0" step="0.01" value={it.price} onChange={e=>update(it.id,'price', parseFloat(e.target.value||0))} /></td>
                <td data-label="GST%">
                  <select value={it.gst} onChange={e=>update(it.id,'gst', parseFloat(e.target.value))}>
                    {GST_RATES.map(r=> <option key={r} value={r}>{r}%</option>)}
                  </select>
                </td>
                <td data-label="Inclusive?" style={{textAlign:'center'}}>
                  <input type="checkbox" checked={it.inclusive} onChange={e=>update(it.id,'inclusive', e.target.checked)} />
                </td>
                <td data-label="Amount" className="amount-cell">0.00</td>
                <td data-label="Actions"><button className="btn ghost" onClick={()=>remove(it.id)}>✕ Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}