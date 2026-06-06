import React, { useState } from 'react';

const TransactionDebug = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  };

  const testTransaction = async () => {
    setLogs([]);
    setLoading(true);
    addLog('=== STARTING TRANSACTION TEST ===');

    const payload = {
      items: [
        {
          id: "P001",
          name: "Air Mineral",
          price: 4000,
          quantity: 1
        }
      ],
      total: 4000,
      paymentMethod: "tunai",
      amountPaid: 5000,
      change: 1000
    };

    const url = 'https://script.google.com/macros/s/AKfycbw57djzQnKkSktXbWD3lSUt-e01LxaIafbs3jwsp9UFUFVtf5rUAYaZCGrBwdzuEtJiLQ/exec?action=createTransaction';

    addLog('1. REQUEST PAYLOAD:');
    addLog(JSON.stringify(payload, null, 2));
    
    addLog('2. REQUEST URL:');
    addLog(url);

    addLog('3. REQUEST HEADERS:');
    addLog('Content-Type: text/plain');

    try {
      addLog('4. SENDING REQUEST...');
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify(payload),
      });

      addLog('5. RESPONSE RECEIVED');
      addLog(`   Status: ${response.status} ${response.statusText}`);
      addLog(`   OK: ${response.ok}`);

      const responseText = await response.text();
      addLog('6. RESPONSE TEXT:');
      addLog(responseText);

      try {
        const responseJson = JSON.parse(responseText);
        addLog('7. RESPONSE JSON (parsed):');
        addLog(JSON.stringify(responseJson, null, 2));

        if (responseJson.success) {
          addLog('✅ SUCCESS! Transaction created.');
          addLog(`Transaction ID: ${responseJson.transaction?.id || 'N/A'}`);
          addLog('⚠️ CHECK SALES SHEET for new row!');
        } else {
          addLog('❌ FAILED! Response success = false');
        }
      } catch (parseError) {
        addLog('⚠️ Response is not valid JSON');
        addLog(`Parse error: ${parseError.message}`);
      }

      addLog('=== TEST COMPLETE ===');
    } catch (error) {
      addLog('❌ FETCH ERROR:');
      addLog(`Error: ${error.message}`);
      addLog(`Error Type: ${error.name}`);
      addLog(`Error Stack: ${error.stack}`);
      addLog('=== TEST FAILED ===');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-amber-900 mb-4">
          Transaction Debug
        </h1>
        
        <p className="text-sm text-gray-600 mb-4">
          Testing createTransaction with native fetch() and Content-Type: text/plain
        </p>

        <button
          onClick={testTransaction}
          disabled={loading}
          className="w-full py-3 px-6 bg-amber-700 text-white rounded-lg font-semibold hover:bg-amber-800 disabled:opacity-50 disabled:cursor-not-allowed mb-6"
        >
          {loading ? 'Testing...' : 'Test Transaction'}
        </button>

        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs overflow-x-auto">
          <div className="whitespace-pre-wrap">
            {logs.length === 0 ? (
              <div className="text-gray-500">Click "Test Transaction" to start...</div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Next Steps:</h3>
          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
            <li>Click "Test Transaction" button</li>
            <li>Review console logs above</li>
            <li>Check response status and text</li>
            <li>Open Google Sheet SALES tab</li>
            <li>Verify new row appears with transaction data</li>
            <li>If successful, this implementation will be used in POS</li>
          </ol>
        </div>

        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h3 className="font-semibold text-amber-900 mb-2">Test Payload:</h3>
          <pre className="text-xs text-gray-700 overflow-x-auto">
{`{
  items: [
    { id: "P001", name: "Air Mineral", price: 4000, quantity: 1 }
  ],
  total: 4000,
  paymentMethod: "tunai",
  amountPaid: 5000,
  change: 1000
}`}
          </pre>
        </div>

        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-semibold text-green-900 mb-2">Google Sheet:</h3>
          <a
            href="https://docs.google.com/spreadsheets/d/1-2a5tvwY3BPQInN9uc71SWX4cDwFu2lAKhaBN7n_M-s/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline break-all"
          >
            https://docs.google.com/spreadsheets/d/1-2a5tvwY3BPQInN9uc71SWX4cDwFu2lAKhaBN7n_M-s/edit
          </a>
        </div>
      </div>
    </div>
  );
};

export default TransactionDebug;
