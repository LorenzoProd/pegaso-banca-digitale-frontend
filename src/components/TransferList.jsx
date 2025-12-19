
import React from 'react';

const TransferList = ({ transfers, error }) => {
  if (error) {
    return <p className="text-danger text-center mt-3">{error}</p>;
  }

  if (!transfers || transfers.length === 0) {
    return <p className="text-muted text-center mt-3">Nessun bonifico recente.</p>;
  }

  const formatCurrency = (value) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);

  return (
    <div className="table-responsive">
      <table className="table table-dark table-hover">
        <thead>
          <tr>
            <th scope="col">Destinatario</th>
            <th scope="col" className="text-end">Importo</th>
          </tr>
        </thead>
        <tbody>
          {transfers.map((transfer) => (
            <tr key={transfer.id}>
              <td>
                <div className="fw-bold text-light">{transfer.counterparty_name || transfer.recipient_iban}</div>
                <small className="text-muted">{transfer.description}</small>
              </td>
              <td className="text-end fw-bold text-light">{formatCurrency(transfer.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransferList;
