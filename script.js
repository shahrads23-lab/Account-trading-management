 const DATA_FILE = 'trading_data';
        let daysData = JSON.parse(localStorage.getItem(DATA_FILE)) || {};

      
        const initialCapitalInput = document.getElementById('initialCapital');
        const finalCapitalInput = document.getElementById('finalCapital');
        const totalTradesInput = document.getElementById('totalTrades');
        const winningTradesInput = document.getElementById('winningTrades');
        const addDayBtn = document.getElementById('addDayBtn');
        const deleteAllBtn = document.getElementById('deleteAllBtn');
        const tableBody = document.getElementById('tableBody');
        const summaryElement = document.getElementById('summary');

    
        refreshTable();

    
        addDayBtn.addEventListener('click', addDay);
        deleteAllBtn.addEventListener('click', deleteAllData);

        function addDay() {
            const initial = parseFloat(initialCapitalInput.value);
            const final = parseFloat(finalCapitalInput.value);
            const total = parseInt(totalTradesInput.value);
            const wins = parseInt(winningTradesInput.value);

           
            if (isNaN(initial) || isNaN(final) || isNaN(total) || isNaN(wins)) {
                alert('Please enter valid numbers in all fields');
                return;
            }

            const dayNum = Object.keys(daysData).length + 1;
            if (dayNum > 30) {
                alert('Maximum of 30 days reached');
                return;
            }

            const profit = final - initial;
            const roi = initial !== 0 ? (profit / initial) * 100 : 0;
            const winRate = total !== 0 ? (wins / total) * 100 : 0;

            daysData[dayNum] = {
                initial: initial,
                final: final,
                profit: profit,
                roi: roi,
                winRate: winRate
            };

          
            localStorage.setItem(DATA_FILE, JSON.stringify(daysData));

          
            refreshTable();

          
            initialCapitalInput.value = '';
            finalCapitalInput.value = '';
            totalTradesInput.value = '';
            winningTradesInput.value = '';
        }

        function deleteDay(dayNum) {
            if (confirm(`Are you sure you want to delete Day ${dayNum}?`)) {
                delete daysData[dayNum];
                
              
                const newDaysData = {};
                let newKey = 1;
                for (const [oldKey] of Object.entries(daysData).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) {
                    if (parseInt(oldKey) !== parseInt(dayNum)) {
                        newDaysData[newKey] = daysData[oldKey];
                        newKey++;
                    }
                }
                
                daysData = newDaysData;
                
                // Save to localStorage
                localStorage.setItem(DATA_FILE, JSON.stringify(daysData));
                
                // Refresh UI
                refreshTable();
            }
        }

        function deleteAllData() {
            if (confirm('Are you sure you want to delete ALL trading data? This cannot be undone!')) {
                daysData = {};
                localStorage.removeItem(DATA_FILE);
                refreshTable();
            }
        }

        function refreshTable() {
           
            tableBody.innerHTML = '';

            
            for (const [day, data] of Object.entries(daysData)) {
                const row = document.createElement('tr');
                
              
                const profitClass = data.profit >= 0 ? 'profit-positive' : 'profit-negative';
                
                row.innerHTML = `
                    <td>📅 Day ${day}</td>
                    <td>$${data.initial.toFixed(2)}</td>
                    <td>$${data.final.toFixed(2)}</td>
                    <td class="${profitClass}">$${data.profit.toFixed(2)}</td>
                    <td class="${profitClass}">${data.roi.toFixed(2)}%</td>
                    <td>${data.winRate.toFixed(2)}%</td>
                    <td>
                        <button class="btn-delete" onclick="deleteDay(${day})">🗑️</button>
                    </td>
                `;
                
                tableBody.appendChild(row);
            }

            updateSummary();
        }

        function updateSummary() {
            if (Object.keys(daysData).length === 0) {
                summaryElement.textContent = '🚀 Start tracking your trading performance!';
                return;
            }

            const totalStart = Object.values(daysData).reduce((sum, day) => sum + day.initial, 0);
            const totalEnd = Object.values(daysData).reduce((sum, day) => sum + day.final, 0);
            const totalProfit = totalEnd - totalStart;

            const avgRoi = Object.values(daysData).reduce((sum, day) => sum + day.roi, 0) / Object.keys(daysData).length;
            const avgWinRate = Object.values(daysData).reduce((sum, day) => sum + day.winRate, 0) / Object.keys(daysData).length;

            const profitClass = totalProfit >= 0 ? 'profit-positive' : 'profit-negative';
            const roiClass = avgRoi >= 0 ? 'profit-positive' : 'profit-negative';

            summaryElement.innerHTML = `
                📈 Total Profit: <span class="${profitClass}">$${totalProfit.toFixed(2)}</span> | 
                🎯 Avg ROI: <span class="${roiClass}">${avgRoi.toFixed(2)}%</span> | 
                🎲 Avg Win Rate: ${avgWinRate.toFixed(2)}%
            `;
        }