<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Function to get CPU information
function getCPUInfo() {
    $cpuinfo = file_get_contents("/proc/cpuinfo");
    preg_match("/model name\s+:\s+(.+)/", $cpuinfo, $model);
    preg_match_all("/processor\s+:\s+(\d+)/", $cpuinfo, $cores);
    
    // Get CPU frequency
    $freq = file_get_contents("/proc/cpuinfo");
    preg_match("/cpu MHz\s+:\s+([0-9.]+)/", $freq, $frequency);
    
    // Get CPU usage (more accurate method)
    $stat1 = file('/proc/stat');
    sleep(1);
    $stat2 = file('/proc/stat');
    
    $info1 = explode(" ", preg_replace("!cpu +!", "", $stat1[0]));
    $info2 = explode(" ", preg_replace("!cpu +!", "", $stat2[0]));
    
    $dif = array();
    $dif['user'] = $info2[0] - $info1[0];
    $dif['nice'] = $info2[1] - $info1[1];
    $dif['sys'] = $info2[2] - $info1[2];
    $dif['idle'] = $info2[3] - $info1[3];
    $total = array_sum($dif);
    $cpu_usage = round(($total - $dif['idle']) / $total * 100, 2);
    
    return [
        'model' => isset($model[1]) ? trim($model[1]) : 'Unknown',
        'cores' => isset($cores[1]) ? count($cores[1]) : 1,
        'architecture' => php_uname('m'),
        'frequency' => isset($frequency[1]) ? round($frequency[1] / 1000, 2) . ' GHz' : 'Unknown',
        'usage' => $cpu_usage
    ];
}

// Function to get memory information
function getMemoryInfo() {
    $meminfo = file_get_contents("/proc/meminfo");
    preg_match("/MemTotal:\s+(\d+)/", $meminfo, $total);
    preg_match("/MemAvailable:\s+(\d+)/", $meminfo, $available);
    preg_match("/SwapTotal:\s+(\d+)/", $meminfo, $swap_total);
    preg_match("/SwapFree:\s+(\d+)/", $meminfo, $swap_free);
    
    $total_mem = $total[1] / 1024 / 1024; // Convert to GB
    $available_mem = $available[1] / 1024 / 1024;
    $used_mem = $total_mem - $available_mem;
    $usage_percent = round(($used_mem / $total_mem) * 100, 2);
    
    $swap_total_gb = $swap_total[1] / 1024 / 1024;
    $swap_used_gb = $swap_total_gb - ($swap_free[1] / 1024 / 1024);
    
    return [
        'total' => round($total_mem, 2),
        'used' => round($used_mem, 2),
        'available' => round($available_mem, 2),
        'percent' => $usage_percent,
        'swap_total' => round($swap_total_gb, 2),
        'swap_used' => round($swap_used_gb, 2)
    ];
}

// Function to get disk information
function getDiskInfo() {
    $total = disk_total_space("/") / (1024 * 1024 * 1024); // GB
    $free = disk_free_space("/") / (1024 * 1024 * 1024);
    $used = $total - $free;
    $percent = round(($used / $total) * 100, 2);
    
    // Get filesystem type
    $df = shell_exec("df -T / | tail -1");
    $parts = preg_split('/\s+/', $df);
    $filesystem = isset($parts[1]) ? $parts[1] : 'Unknown';
    
    return [
        'total' => round($total, 2),
        'used' => round($used, 2),
        'free' => round($free, 2),
        'percent' => $percent,
        'filesystem' => $filesystem
    ];
}

// Function to get system information
function getSystemInfo() {
    $hostname = trim(shell_exec("hostname"));
    $os = trim(shell_exec("lsb_release -d | cut -f2"));
    $kernel = trim(shell_exec("uname -r"));
    $uptime = trim(shell_exec("uptime -p"));
    $last_boot = trim(shell_exec("who -b | awk '{print $3, $4}'"));
    $current_users = trim(shell_exec("who | wc -l"));
    $load = sys_getloadavg();
    $load_average = round($load[0], 2) . ', ' . round($load[1], 2) . ', ' . round($load[2], 2);
    $process_count = trim(shell_exec("ps aux | wc -l"));
    
    return [
        'hostname' => $hostname,
        'os' => $os,
        'kernel' => $kernel,
        'uptime' => $uptime,
        'last_boot' => $last_boot,
        'current_users' => $current_users,
        'load_average' => $load_average,
        'process_count' => $process_count
    ];
}

// Function to get network information
function getNetworkInfo() {
    $hostname = trim(shell_exec("hostname"));
    $ip = trim(shell_exec("hostname -I | awk '{print $1}'"));
    $interface = trim(shell_exec("ip route | grep default | awk '{print $5}'"));
    
    // Get network traffic (simplified)
    $traffic = "N/A";
    
    return [
        'hostname' => $hostname,
        'ip_address' => $ip,
        'interface' => $interface,
        'traffic' => $traffic
    ];
}

// Function to check services status
function getServicesStatus() {
    $services = ['apache2', 'mysql', 'ssh', 'nginx'];
    $status = [];
    
    foreach ($services as $service) {
        $output = shell_exec("systemctl is-active $service 2>/dev/null");
        $status[] = [
            'name' => $service,
            'status' => trim($output) === 'active' ? 'running' : 'stopped'
        ];
    }
    
    return $status;
}

// Main response
$response = [
    'cpu' => getCPUInfo(),
    'ram' => getMemoryInfo(),
    'storage' => getDiskInfo(),
    'timestamp' => date("Y-m-d H:i:s")
];

// Add extended information if requested
if (isset($_GET['extended']) && $_GET['extended'] == 'true') {
    $response['system'] = getSystemInfo();
    $response['network'] = getNetworkInfo();
    $response['services'] = getServicesStatus();
}

echo json_encode($response);
?>
