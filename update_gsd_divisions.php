<?php
/**
 * GSD Divisions Update Script
 * This script removes old GSD divisions and adds new ones (GSD 001-131)
 */

// Database configuration
$host = 'localhost';
$dbname = 'hams';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "Connected to database successfully.\n";
    
    // First, let's remove any existing GSD divisions with old names
    echo "Removing old GSD divisions...\n";
    $stmt = $pdo->prepare("DELETE FROM grama_sewa_divisions WHERE division_name LIKE '%Haguranketha%' OR division_name LIKE '%Highland%' OR division_name LIKE '%Coconut%'");
    $stmt->execute();
    $deletedCount = $stmt->rowCount();
    echo "Deleted $deletedCount old GSD divisions.\n";
    
    // Also delete any divisions that might be outside our range (001-131)
    $stmt = $pdo->prepare("DELETE FROM grama_sewa_divisions WHERE division_number < 1 OR division_number > 131");
    $stmt->execute();
    $outOfRangeCount = $stmt->rowCount();
    echo "Deleted $outOfRangeCount divisions outside GSD 001-131 range.\n";
    
    // Clear all existing GSD divisions to ensure clean slate
    $stmt = $pdo->prepare("DELETE FROM grama_sewa_divisions");
    $stmt->execute();
    $totalDeleted = $stmt->rowCount();
    echo "Cleared $totalDeleted existing GSD divisions.\n";
    
    // Insert new Grama Sewa Divisions (GSD 001-131)
    echo "Inserting new GSD divisions (001-131)...\n";
    
    $divisions = [];
    $districts = ['Kandy', 'Matale', 'Nuwara Eliya', 'Kegalle'];
    $provinces = ['Central Province', 'Sabaragamuwa Province'];
    
    for ($i = 1; $i <= 131; $i++) {
        $divisionName = sprintf('GSD %03d', $i);
        
        // Distribute divisions across districts
        if ($i <= 50) {
            $district = 'Kandy';
            $province = 'Central Province';
        } elseif ($i <= 100) {
            $district = 'Matale';
            $province = 'Central Province';
        } elseif ($i <= 110) {
            $district = 'Nuwara Eliya';
            $province = 'Central Province';
        } else {
            $district = 'Kegalle';
            $province = 'Sabaragamuwa Province';
        }
        
        $population = rand(6000, 9500);
        $area = rand(20, 30);
        
        $divisions[] = [
            'division_number' => $i,
            'division_name' => $divisionName,
            'district' => $district,
            'province' => $province,
            'population' => $population,
            'area_sq_km' => $area,
            'status' => 'active'
        ];
    }
    
    // Batch insert
    $pdo->beginTransaction();
    
    $stmt = $pdo->prepare("
        INSERT INTO grama_sewa_divisions 
        (division_number, division_name, district, province, population, area_sq_km, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
        division_name = VALUES(division_name),
        district = VALUES(district),
        province = VALUES(province),
        population = VALUES(population),
        area_sq_km = VALUES(area_sq_km),
        status = VALUES(status)
    ");
    
    $insertedCount = 0;
    foreach ($divisions as $division) {
        $stmt->execute([
            $division['division_number'],
            $division['division_name'],
            $division['district'],
            $division['province'],
            $division['population'],
            $division['area_sq_km'],
            $division['status']
        ]);
        $insertedCount++;
    }
    
    $pdo->commit();
    echo "Successfully inserted $insertedCount new GSD divisions.\n";
    
    // Verify the changes
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM grama_sewa_divisions");
    $total = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "Total GSD divisions in database: $total\n";
    
    // Check for divisions with old names
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM grama_sewa_divisions WHERE division_name LIKE '%Haguranketha%' OR division_name LIKE '%Highland%' OR division_name LIKE '%Coconut%'");
    $oldDivisions = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "Divisions with old names remaining: $oldDivisions\n";
    
    // Show sample of new divisions
    $stmt = $pdo->query("SELECT division_number, division_name, district FROM grama_sewa_divisions WHERE division_number BETWEEN 1 AND 10 ORDER BY division_number");
    $sample = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "\nSample of new divisions:\n";
    foreach ($sample as $row) {
        echo sprintf("GSD %03d - %s (%s)\n", $row['division_number'], $row['division_name'], $row['district']);
    }
    
    echo "\nGSD divisions update completed successfully!\n";
    echo "All farmer registrations will now use GSD divisions 001-131.\n";
    
} catch (PDOException $e) {
    echo "Database error: " . $e->getMessage() . "\n";
    if ($pdo->inTransaction()) {
        $pdo->rollback();
    }
    exit(1);
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>