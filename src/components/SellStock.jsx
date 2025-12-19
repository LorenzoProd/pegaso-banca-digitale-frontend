
import React, { useState } from 'react';
import api from '../services/api';

const SellStock = ({ stock, onSellSuccess, onCancel }) => {
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!quantity || parseInt(quantity) <= 0) {
      setError('Inserisci una quantità valida.');
      return;
    }
    if (parseInt(quantity) > stock.quantity) {
      setError(`Non puoi vendere più di ${stock.quantity} azioni.`);
      return;
    }
    
    if (!stock.stock_id) {
      setError('Errore: ID azione non trovato. Riprova.');
      console.error("Oggetto 'stock' ricevuto senza 'stock_id':", stock);
      return;
    }

    setError(null);
    setSuccess(null);
    try {
      await api.post('/stock-transactions/', {
        stock: stock.stock_id,
        quantity: parseInt(quantity),
        transaction_type: 'SELL',
      });
      setSuccess(`Vendita di ${quantity} azioni di ${stock.symbol} completata!`);
      
      setTimeout(() => {
        if (onSellSuccess) {
          onSellSuccess();
        }
      }, 1500);

    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Impossibile completare la vendita.';
      setError(errorMsg);
    }
  };

  return (
    <div className="p-3 border border-danger rounded" style={{backgroundColor: 'rgba(248, 81, 73, 0.1)'}}>
      <h4 className="h5 mb-3 text-danger">Vendi {stock.symbol}</h4>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      {!success && (
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Quantità da vendere (max: {stock.quantity})</label>
            <input 
              type="number" 
              className="form-control" 
              value={quantity} 
              onChange={(e) => setQuantity(e.target.value)} 
              placeholder="Numero di azioni"
              min="1"
              max={stock.quantity}
            />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>Annulla</button>
            <button type="submit" className="btn btn-danger">Conferma Vendita</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default SellStock;
