
import React from 'react';

const LoanList = ({ loans, error }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return <span className="badge bg-success">Approvato</span>;
      case 'REJECTED':
        return <span className="badge bg-danger">Rifiutato</span>;
      case 'PENDING':
      default:
        return <span className="badge bg-warning text-dark">In Attesa</span>;
    }
  };

  if (error) {
    return <p className="text-danger text-center mt-3">{error}</p>;
  }

  if (!loans || loans.length === 0) {
    return <p className="text-muted text-center mt-3">Nessuna richiesta di prestito.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-dark table-hover">
        <thead>
          <tr>
            <th>Richiesta</th>
            <th className="text-end">Stato</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.id}>
              <td>
                <div className="fw-bold text-light">
                  {new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(loan.amount)}
                </div>
                <small className="text-muted">
                  {loan.duration_months} mesi - {new Date(loan.created_at).toLocaleDateString('it-IT')}
                </small>
              </td>
              <td className="text-end">{getStatusBadge(loan.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LoanList;
