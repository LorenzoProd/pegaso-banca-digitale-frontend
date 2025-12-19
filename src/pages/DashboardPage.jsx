
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import api from '../services/api';
import AccountBalance from '../components/AccountBalance';
import LoanList from '../components/LoanList';
import CreateLoanRequest from '../components/CreateLoanRequest';
import TransferList from '../components/TransferList';
import CreateTransfer from '../components/CreateTransfer';
import StockTransactionList from '../components/StockTransactionList';
import BuyStock from '../components/BuyStock';
import PortfolioTable from '../components/PortfolioTable';
import SellStock from '../components/SellStock';

const DashboardPage = () => {
  // Forms visibility state
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [stockToSell, setStockToSell] = useState(null);

  // Data state
  const [accountData, setAccountData] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [stockTransactions, setStockTransactions] = useState([]);
  
  // Error state
  const [accountError, setAccountError] = useState(null);
  const [transfersError, setTransfersError] = useState(null);
  const [loansError, setLoansError] = useState(null);
  const [stockTransactionsError, setStockTransactionsError] = useState(null);

  const initialPortfolioValueRef = useRef(null);

  // --- DATA FETCHING ---
  const fetchAccountData = useCallback(async () => {
    try {
      const response = await api.get('/accounts/');
      if (response.data && response.data.length > 0) {
        const data = response.data[0];
        setAccountData(data);
        if (initialPortfolioValueRef.current === null && data.total_portfolio_value) {
          initialPortfolioValueRef.current = parseFloat(data.total_portfolio_value);
        }
        setAccountError(null);
      } else {
        setAccountError('Nessun conto trovato.');
      }
    } catch (err) {
      setAccountError('Impossibile caricare i dati del conto.');
    }
  }, []);

  const fetchStocks = useCallback(async () => {
    try {
      const response = await api.get('/stocks/');
      setStocks(response.data);
    } catch (err) {
      console.error("Errore prezzi azioni:", err);
    }
  }, []);

  const fetchTransfers = useCallback(async () => {
    try {
      const response = await api.get('/transfers/');
      setTransfers(response.data);
      setTransfersError(null);
    } catch (err) {
      setTransfersError('Impossibile caricare i bonifici.');
    }
  }, []);

  const fetchLoans = useCallback(async () => {
    try {
      const response = await api.get('/loans/');
      setLoans(response.data);
      setLoansError(null);
    } catch (err) {
      setLoansError('Impossibile caricare i prestiti.');
    }
  }, []);

  const fetchStockTransactions = useCallback(async () => {
    try {
      const response = await api.get('/stock-transactions/');
      setStockTransactions(response.data);
      setStockTransactionsError(null);
    } catch (err) {
      setStockTransactionsError('Impossibile caricare le transazioni.');
    }
  }, []);

  useEffect(() => {
    fetchAccountData();
    fetchStocks();
    fetchTransfers();
    fetchLoans();
    fetchStockTransactions();

    const accountInterval = setInterval(fetchAccountData, 10000);
    const stocksInterval = setInterval(fetchStocks, 1000);

    return () => {
      clearInterval(accountInterval);
      clearInterval(stocksInterval);
    };
  }, [fetchAccountData, fetchStocks, fetchTransfers, fetchLoans, fetchStockTransactions]);

  const stocksById = useMemo(() => stocks.reduce((acc, stock) => {
    acc[stock.id] = stock;
    return acc;
  }, {}), [stocks]);

  const realTimeAccountData = useMemo(() => {
    if (!accountData) return null;
    if (stocks.length === 0) return accountData;

    const priceMap = stocks.reduce((acc, s) => ({ ...acc, [s.symbol]: parseFloat(s.current_price) }), {});
    let newTotalPortfolioValue = 0;
    const updatedPortfolio = accountData.portfolio.map(item => {
      const currentPrice = priceMap[item.symbol] || parseFloat(item.current_price);
      const currentValue = item.quantity * currentPrice;
      newTotalPortfolioValue += currentValue;
      // Aggiungiamo l'ID corretto dell'azione all'oggetto del portafoglio
      const stockInfo = stocks.find(s => s.symbol === item.symbol);
      return { ...item, stock_id: stockInfo?.id, current_price: currentPrice, current_value: currentValue };
    });

    const portfolioVariation = { value: 0, percentage: 0 };
    if (initialPortfolioValueRef.current > 0) {
      const initialValue = initialPortfolioValueRef.current;
      portfolioVariation.value = newTotalPortfolioValue - initialValue;
      portfolioVariation.percentage = (portfolioVariation.value / initialValue) * 100;
    }

    return { ...accountData, total_portfolio_value: newTotalPortfolioValue, portfolio: updatedPortfolio, portfolio_variation: portfolioVariation };
  }, [accountData, stocks]);

  // --- HANDLERS ---
  const handleTransferSuccess = () => {
    fetchTransfers();
    fetchAccountData();
    setShowTransferForm(false);
  };

  const handleLoanRequestSuccess = () => {
    fetchLoans();
    setShowLoanForm(false);
  };

  const handleBuySuccess = () => {
    fetchStockTransactions();
    fetchAccountData();
  };

  const handleSellClick = (stock) => {
    setStockToSell(stock);
  };

  const handleSellSuccess = () => {
    fetchStockTransactions();
    fetchAccountData();
    setStockToSell(null);
  };

  const renderSection = (title, buttonText, formState, setFormState, FormComponent, ListComponent, listProps, formProps) => (
    <div className="glass-container h-100 d-flex flex-column">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0">{title}</h2>
        <button className={`btn btn-sm ${formState ? 'btn-secondary' : 'btn-primary'}`} onClick={() => setFormState(!formState)}>
          {formState ? 'Annulla' : buttonText}
        </button>
      </div>
      {formState && (
        <div className="mb-4 p-3 border border-secondary rounded" style={{backgroundColor: 'rgba(0,0,0,0.2)'}}>
          <FormComponent {...formProps} />
        </div>
      )}
      <div className="flex-grow-1"><ListComponent {...listProps} /></div>
    </div>
  );

  return (
    <div className="container-lg py-4 px-lg-5">
      <header className="d-flex justify-content-between align-items-center mb-5">
        <div><h1>Dashboard</h1><p className="lead text-muted">Benvenuto nel tuo centro di controllo finanziario.</p></div>
      </header>
      
      {accountError && <div className="alert alert-danger">{accountError}</div>}

      <div className="row mb-4"><div className="col-12"><div className="glass-container"><AccountBalance account={realTimeAccountData} /></div></div></div>

      <div className="row">
        <div className="col-lg-6 mb-4">{renderSection("Bonifici", "Nuovo", showTransferForm, setShowTransferForm, CreateTransfer, TransferList, { transfers, error: transfersError }, { onTransferSuccess: handleTransferSuccess })}</div>
        <div className="col-lg-6 mb-4">{renderSection("Prestiti", "Richiedi", showLoanForm, setShowLoanForm, CreateLoanRequest, LoanList, { loans, error: loansError }, { onLoanRequestSuccess: handleLoanRequestSuccess })}</div>
      </div>

      <div className="row">
        <div className="col-12 mb-4">
          <div className="glass-container h-100">
            
            {stockToSell ? (
              <SellStock 
                stock={stockToSell} 
                onSellSuccess={handleSellSuccess}
                onCancel={() => setStockToSell(null)}
              />
            ) : (
              <>
                <h2 className="h4 mb-3">Mercato Azionario</h2>
                {realTimeAccountData && <PortfolioTable portfolio={realTimeAccountData.portfolio} onSellClick={handleSellClick} />}
                <hr className="my-4 border-secondary" />
                <div className="row">
                  <div className="col-lg-8 mb-4 mb-lg-0"><BuyStock stocks={stocks} onTransactionSuccess={handleBuySuccess} /></div>
                  <div className="col-lg-4"><StockTransactionList transactions={stockTransactions} stocks={stocksById} error={stockTransactionsError} /></div>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
