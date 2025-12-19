
import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';

const BuyStock = ({ stocks = [], onTransactionSuccess }) => {
  const [selectedStock, setSelectedStock] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const initialPricesRef = useRef({});

  useEffect(() => {
    if (stocks.length > 0) {
      stocks.forEach(stock => {
        if (initialPricesRef.current[stock.id] === undefined) {
          initialPricesRef.current[stock.id] = parseFloat(stock.current_price);
        }
      });
    }
  }, [stocks]);

  const handleSelectStock = (stock) => {
    setSelectedStock(stock);
    setSuccess(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStock || !quantity) {
      setError('Seleziona un\'azione e inserisci una quantità.');
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await api.post('/stock-transactions/', {
        stock: selectedStock.id,
        quantity: parseInt(quantity),
        transaction_type: 'BUY',
      });
      setSuccess(`Acquisto di ${quantity} azioni di ${selectedStock.symbol} completato!`);
      setQuantity('');
      setSelectedStock(null);

      if (onTransactionSuccess) {
        onTransactionSuccess();
      }

    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Impossibile completare l\'acquisto.';
      setError(errorMsg);
    }
  };

  const getVariation = (stock) => {
    const initialPrice = initialPricesRef.current[stock.id];
    if (initialPrice === undefined || initialPrice === 0) return null;

    const currentPrice = parseFloat(stock.current_price);
    const variation = ((currentPrice - initialPrice) / initialPrice) * 100;
    
    return {
      value: variation,
      formatted: `${variation > 0 ? '+' : ''}${variation.toFixed(2)}%`,
      color: variation >= 0 ? 'text-success' : 'text-danger',
      icon: variation >= 0 ? '▲' : '▼'
    };
  };

  return (
    <div>
      <h3 className="h5 mb-3">Acquisto Rapido</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row row-cols-2 row-cols-md-3 g-3 mb-4">
        {stocks.map((stock) => {
          const variation = getVariation(stock);
          return (
            <div key={stock.id} className="col">
              <div 
                className={`card h-100 text-center p-2 ${selectedStock?.id === stock.id ? 'border-primary' : 'border-secondary'}`}
                onClick={() => handleSelectStock(stock)}
                style={{ 
                  cursor: 'pointer', 
                  transition: 'transform 0.2s, border-color 0.2s',
                  backgroundColor: 'rgba(22, 27, 34, 0.8)',
                  backdropFilter: 'blur(10px)'
                }}
                onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div className="card-body p-2">
                  <h5 className="card-title fw-bold mb-1 text-light">{stock.symbol}</h5>
                  <p className="card-text small text-muted mb-2 text-truncate" title={stock.name}>{stock.name}</p>
                  <p className="card-text fw-bold mb-1 text-info">{new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(stock.current_price)}</p>
                  
                  {variation && (
                    <small className={`d-block fw-bold ${variation.color}`}>
                      {variation.icon} {variation.formatted}
                    </small>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedStock && (
        <div className="p-3 border border-secondary rounded" style={{backgroundColor: 'rgba(0,0,0,0.2)'}}>
          <form onSubmit={handleSubmit}>
            <div className="row align-items-end g-3">
              <div className="col-md-5">
                <label className="form-label">Azione Selezionata</label>
                <input type="text" className="form-control" disabled value={`${selectedStock.symbol} - ${selectedStock.name}`} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Quantità</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={quantity} 
                  onChange={(e) => setQuantity(e.target.value)} 
                  placeholder="Numero di azioni"
                  min="1"
                />
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-primary w-100">Acquista</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BuyStock;
