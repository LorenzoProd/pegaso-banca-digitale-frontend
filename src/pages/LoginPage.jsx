
import React from 'react';
import Login from '../components/Login';

const LoginPage = () => {
  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-12">
          <div className="glass-container text-center">
            <h1 className="mb-2">Pegaso Banca</h1>
            <p className="text-muted mb-4">Il futuro del banking, oggi.</p>
            <Login />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
