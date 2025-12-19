
import React, { useState } from 'react';
import api from '../services/api';

const CreateTransfer = ({ onTransferSuccess }) => {
  const [recipientIban, setRecipientIban] = useState('');
  const [counterpartyName, setCounterpartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    try {
      await api.post('/transfers/', {
        recipient_iban: recipientIban,
        counterparty_name: counterpartyName,
        amount,
        description,
      });
      setSuccess('Bonifico inviato con successo!');
      // Reset form
      setRecipientIban('');
      setCounterpartyName('');
      setAmount('');
      setDescription('');
      
      // Esegui la callback di successo, se fornita
      if (onTransferSuccess) {
        onTransferSuccess();
      }

    } catch (err) {
      let errorMsg = 'Impossibile effettuare il bonifico.';
      
      if (err.response && err.response.data) {
        const data = err.response.data;
        if (data.detail) {
          errorMsg = Array.isArray(data.detail) ? data.detail.join(' ') : data.detail;
        } else {
          const fieldErrors = Object.keys(data).map(key => {
            const messages = Array.isArray(data[key]) ? data[key].join(' ') : data[key];
            const fieldName = key === 'amount' ? 'Importo' : 
                              key === 'description' ? 'Causale' : 
                              key === 'recipient_iban' ? 'IBAN Beneficiario' : 
                              key === 'counterparty_name' ? 'Intestatario' : key;
            return `${fieldName}: ${messages}`;
          });
          
          if (fieldErrors.length > 0) {
            setError(
              <ul className="mb-0 ps-3">
                {fieldErrors.map((err, index) => <li key={index}>{err}</li>)}
              </ul>
            );
            return;
          }
        }
      }

      setError(errorMsg);
    }
  };

  return (
    <div>
      <h3 className="h5 mb-3">Nuovo Bonifico</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">IBAN Beneficiario</label>
          <input type="text" className="form-control" value={recipientIban} onChange={(e) => setRecipientIban(e.target.value)} placeholder="IT00..." />
        </div>
        <div className="mb-3">
          <label className="form-label">Intestatario</label>
          <input type="text" className="form-control" value={counterpartyName} onChange={(e) => setCounterpartyName(e.target.value)} placeholder="Nome Cognome" />
        </div>
        <div className="mb-3">
          <label className="form-label">Importo (€)</label>
          <input type="number" className="form-control" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </div>
        <div className="mb-3">
          <label className="form-label">Causale</label>
          <input type="text" className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrizione del pagamento" />
        </div>
        
        {error && <div className="alert alert-danger mt-3">{error}</div>}
        {success && <div className="alert alert-success mt-3">{success}</div>}

        <div className="d-grid">
          <button type="submit" className="btn btn-primary mt-2">Invia Bonifico</button>
        </div>
      </form>
    </div>
  );
};

export default CreateTransfer;
