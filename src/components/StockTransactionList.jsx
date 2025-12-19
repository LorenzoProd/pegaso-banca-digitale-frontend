
import React from 'react';

const StockTransactionList = ({ transactions, stocks, error }) => {
  const getTransactionTypeClass = (type) => {
    return type === 'BUY' ? 'text-success' : 'text-danger';
  };

  if (error) {
    return <p className="text-danger text-center mt-3">{error}</p>;
  }

  if (!transactions || transactions.length === 0) {
    return <p className="text-muted text-center mt-3">Nessuna transazione azionaria.</p>;
  }
  
  const formatCurrency = (value) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);

  return (
    <div className="table-responsive">
      <h3 className="h5 mb-3">Storico Transazioni</h3>
      <table className="table table-dark table-hover">
        <thead>
          <tr>
            <th scope="col">Operazione</th>
            <th scope="col" className="text-end">Totale</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td>
                <div className={`fw-bold ${getTransactionTypeClass(tx.transaction_type)}`}>
                  {tx.transaction_type === 'BUY' ? 'ACQ' : 'VEN'} {tx.quantity} {stocks[tx.stock]?.symbol || `ID: ${tx.stock}`}
                </div>
                <small className="text-muted">
                  @ {formatCurrency(tx.price_at_transaction)}
                </small>
              </td>
              <td className={`text-end fw-bold ${getTransactionTypeClass(tx.transaction_type)}`}>
                {formatCurrency(tx.total_amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StockTransactionList;
