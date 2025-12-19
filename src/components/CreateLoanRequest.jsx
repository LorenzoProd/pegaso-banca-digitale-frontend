
import React, { useState, useEffect } from 'react';
import api from '../services/api';

const CreateLoanRequest = ({ onLoanRequestSuccess }) => {
  const [amount, setAmount] = useState('10000');
  const [duration, setDuration] = useState('12');
  const [reason, setReason] = useState('PERSONAL');
  const [requiredByDate, setRequiredByDate] = useState('');
  
  const [previewData, setPreviewData] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchPreview = async () => {
      if (!amount || !duration || parseFloat(amount) <= 0) {
        setPreviewData(null);
        return;
      }

      try {
        const response = await api.get(`/loans/preview/?amount=${amount}&duration_months=${duration}`);
        setPreviewData(response.data);
        setPreviewError(null);
      } catch (err) {
        setPreviewData(null);
        setPreviewError('Impossibile calcolare l\'anteprima.');
      }
    };

    const timeoutId = setTimeout(fetchPreview, 500);
    return () => clearTimeout(timeoutId);
  }, [amount, duration]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    try {
      await api.post('/loans/', {
        amount,
        duration_months: parseInt(duration),
        reason,
        required_by_date: requiredByDate,
      });
      setSuccess('Richiesta di prestito inviata con successo!');
      // Reset form
      setAmount('10000');
      setDuration('12');
      setReason('PERSONAL');
      setRequiredByDate('');
      setPreviewData(null);

      if (onLoanRequestSuccess) {
        onLoanRequestSuccess();
      }

    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Impossibile creare la richiesta.';
      setError(errorMsg);
    }
  };

  const formatCurrency = (value) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);
  const formatPercent = (value) => `${value}%`;

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Importo (€)</label>
            <input type="number" className="form-control" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label">Durata</label>
            <select className="form-select" value={duration} onChange={(e) => setDuration(e.target.value)}>
              {[6, 12, 18, 24, 36, 48, 60].map(m => <option key={m} value={m}>{m} Mesi</option>)}
            </select>
          </div>
        </div>
        
        {previewData && (
          <div className="alert alert-info mt-3 mb-3 p-3">
            <h6 className="alert-heading fw-bold">Anteprima Piano di Rimborso</h6>
            <hr className="my-2" />
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted">Rata Mensile</span>
              <span className="fw-bold fs-5">{formatCurrency(previewData.monthly_installment)}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted">Totale da Restituire</span>
              <span className="fw-bold">{formatCurrency(previewData.total_due)}</span>
            </div>
{/*
            <hr className="my-2" />
*/}
            {/*<div className="d-flex justify-content-between align-items-center small">
              <span className="text-muted">Tasso (TAN)</span>
              <span>{formatPercent(previewData.tan)}</span>
            </div>*/}
            {/*<div className="d-flex justify-content-between align-items-center small">
              <span className="text-muted">TAEG</span>
              <span className="fw-bold">{formatPercent(previewData.taeg)}</span>
            </div>*/}
          </div>
        )}
        {previewError && !previewData && <div className="alert alert-warning">{previewError}</div>}

        <div className="row g-3 mt-2">
          <div className="col-md-6">
            <label className="form-label">Motivo</label>
            <select className="form-select" value={reason} onChange={(e) => setReason(e.target.value)}>
              <option value="PERSONAL">Liquidità</option>
              <option value="HOME">Casa</option>
              <option value="CAR">Auto</option>
              <option value="HEALTH">Salute</option>
              <option value="OTHER">Altro</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Data Necessità liquidità</label>
            <input type="date" className="form-control" value={requiredByDate} onChange={(e) => setRequiredByDate(e.target.value)} />
          </div>
        </div>
        
        {error && <div className="alert alert-danger mt-3">{error}</div>}
        {success && <div className="alert alert-success mt-3">{success}</div>}

        <div className="d-grid mt-3">
          <button type="submit" className="btn btn-primary">Invia Richiesta</button>
        </div>
      </form>
    </div>
  );
};

export default CreateLoanRequest;
