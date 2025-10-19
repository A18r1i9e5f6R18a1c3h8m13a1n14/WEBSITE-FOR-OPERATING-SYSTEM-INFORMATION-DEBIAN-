// Additional dashboard functionality
function updateSystemInfo(data) {
  if (!data.system) return;
  
  // System Information
  document.getElementById("hostname").textContent = data.system.hostname || "Loading...";
  document.getElementById("osInfo").textContent = data.system.os || "Loading...";
  document.getElementById("kernelVersion").textContent = data.system.kernel || "Loading...";
  document.getElementById("uptime").textContent = data.system.uptime || "Loading...";
  document.getElementById("lastBoot").textContent = data.system.last_boot || "Loading...";
  document.getElementById("currentUsers").textContent = data.system.current_users || "Loading...";
  document.getElementById("loadAverage").textContent = data.system.load_average || "Loading...";
  document.getElementById("processCount").textContent = data.system.process_count || "Loading...";
  
  // CPU Information
  document.getElementById("cpuModel").textContent = data.cpu.model || "Loading...";
  document.getElementById("cpuCores").textContent = data.cpu.cores ? data.cpu.cores + " Cores" : "Loading...";
  document.getElementById("cpuArch").textContent = data.cpu.architecture || "Loading...";
  document.getElementById("cpuFreq").textContent = data.cpu.frequency || "Loading...";
  
  // Memory Information
  document.getElementById("ramTotal").textContent = data.ram.total ? data.ram.total + " GB" : "Loading...";
  document.getElementById("ramUsed").textContent = data.ram.used ? data.ram.used + " GB" : "Loading...";
  document.getElementById("ramAvailable").textContent = data.ram.available ? data.ram.available + " GB" : "Loading...";
  document.getElementById("swapTotal").textContent = data.ram.swap_total ? data.ram.swap_total + " GB" : "Loading...";
  
  // Disk Information
  document.getElementById("diskTotal").textContent = data.storage.total ? data.storage.total + " GB" : "Loading...";
  document.getElementById("diskUsed").textContent = data.storage.used ? data.storage.used + " GB" : "Loading...";
  document.getElementById("diskFree").textContent = data.storage.free ? data.storage.free + " GB" : "Loading...";
  document.getElementById("diskFilesystem").textContent = data.storage.filesystem || "Loading...";
  
  // Network Information
  document.getElementById("networkHostname").textContent = data.network.hostname || "Loading...";
  document.getElementById("ipAddress").textContent = data.network.ip_address || "Loading...";
  document.getElementById("networkInterface").textContent = data.network.interface || "Loading...";
  document.getElementById("networkTraffic").textContent = data.network.traffic || "Loading...";
  
  // Services Status
  updateServicesStatus(data.services);
}

function updateServicesStatus(services) {
  if (!services || !Array.isArray(services)) return;
  
  let servicesHTML = '';
  services.forEach(service => {
    const statusClass = service.status === 'running' ? 'status-online' : 'status-offline';
    const statusIcon = service.status === 'running' ? 'fa-check-circle' : 'fa-times-circle';
    
    servicesHTML += `
      <div class="info-item">
        <span class="info-label">${service.name}</span>
        <span class="status-badge ${statusClass}">
          <i class="fas ${statusIcon}"></i>
          <span>${service.status}</span>
        </span>
      </div>
    `;
  });
  
  document.getElementById("servicesList").innerHTML = servicesHTML;
}

// Enhanced fetch function
async function fetchEnhancedData() {
  try {
    const res = await fetch("api.php?extended=true");
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    
    const data = await res.json();
    updateSystemInfo(data);
    
  } catch (err) {
    console.error("Error fetching enhanced data:", err);
  }
}

// Initialize enhanced features
document.addEventListener('DOMContentLoaded', function() {
  // Fetch enhanced data less frequently (every 30 seconds)
  fetchEnhancedData();
  setInterval(fetchEnhancedData, 30000);
});
