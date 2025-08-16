import React from 'react'

export default function Header({dark, setDark}){
  return (
    <div className="header">
      <img src="/logo-512.png" alt="logo"/>
      <h1>DPS GST Calculator & Invoice</h1>
      <span className="badge">Digi Product Solutions</span>
      <div className="dark-toggle">
        <label htmlFor="darkMode">Dark</label>
        <input id="darkMode" type="checkbox" checked={dark} onChange={e=>setDark(e.target.checked)} />
      </div>
    </div>
  )
}