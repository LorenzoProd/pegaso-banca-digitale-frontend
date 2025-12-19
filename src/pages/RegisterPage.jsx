
import React from 'react';
import Register from '../components/Register';

const RegisterPage = () => {
  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-12">
          <div className="glass-container text-center">
            <h1 className="mb-2">Crea il tuo conto Pegaso</h1>
            <p className="text-muted mb-4">Entra a far parte della rivoluzione finanziaria.</p>
            <Register />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
