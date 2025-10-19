// Initialize chartss
let cpuChart, ramChart, diskChart;

function initializeCharts() {
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#94a3b8'
        }
      },
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#94a3b8'
        }
      }
    },
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8'
        }
      }
    }
  };

  cpuChart = new Chart(document.getElementById('cpuChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'CPU Usage %',
        data: [],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: chartOptions
  });

  ramChart = new Chart(document.getElementById('ramChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'RAM Usage %',
        data: [],
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: chartOptions
  });

  diskChart = new Chart(document.getElementById('diskChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Disk Usage %',
        data: [],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: chartOptions
  });
}

// Update charts with new data
function updateCharts(cpu, ram, disk) {
  const now = new Date();
  const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
  
  // CPU Chart
  if (cpuChart.data.labels.length > 10) {
    cpuChart.data.labels.shift();
    cpuChart.data.datasets[0].data.shift();
  }
  cpuChart.data.labels.push(timeLabel);
  cpuChart.data.datasets[0].data.push(cpu);
  cpuChart.update('none');
  
  // RAM Chart
  if (ramChart.data.labels.length > 10) {
    ramChart.data.labels.shift();
    ramChart.data.datasets[0].data.shift();
  }
  ramChart.data.labels.push(timeLabel);
  ramChart.data.datasets[0].data.push(ram);
  ramChart.update('none');
  
  // Disk Chart
  if (diskChart.data.labels.length > 10) {
    diskChart.data.labels.shift();
    diskChart.data.datasets[0].data.shift();
  }
  diskChart.data.labels.push(timeLabel);
  diskChart.data.datasets[0].data.push(disk);
  diskChart.update('none');
}

async function fetchData() {
  try {
    const res = await fetch("api.php");
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    
    const data = await res.json();

    // Update basic metrics
    document.getElementById("cpuUsage").textContent = data.cpu.usage.toFixed(2) + "%";
    document.getElementById("ramUsage").textContent = data.ram.percent.toFixed(2) + "%";
    document.getElementById("diskUsage").textContent = data.storage.percent.toFixed(2) + "%";
    
    // Update progress bars
    document.getElementById("cpuBar").style.width = data.cpu.usage + "%";
    document.getElementById("ramBar").style.width = data.ram.percent + "%";
    document.getElementById("diskBar").style.width = data.storage.percent + "%";

    // Update charts
    updateCharts(data.cpu.usage, data.ram.percent, data.storage.percent);

    // Update status
    document.getElementById("statusText").className = "status-badge status-online";
    document.getElementById("statusText").innerHTML = '<i class="fas fa-circle"></i><span>Server Online</span>';
    document.getElementById("lastUpdate").textContent = new Date().toLocaleString('id-ID');

  } catch (err) {
    console.error("Error fetching data:", err);
    document.getElementById("statusText").className = "status-badge status-offline";
    document.getElementById("statusText").innerHTML = '<i class="fas fa-circle"></i><span>Server Offline</span>';
  }
}

// Initialize and start auto-refresh
document.addEventListener('DOMContentLoaded', function() {
  initializeCharts();
  fetchData();
  setInterval(fetchData, 5000);
});
