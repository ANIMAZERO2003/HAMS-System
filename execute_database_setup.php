<?php
/**
 * HAMS Database Setup Script
 * Executes the database schema creation
 */

// Database configuration
$host = 'localhost';
$username = 'root';
$password = ''; // Default XAMPP MySQL password
$database = 'hams_agricultural_system';

// Read the SQL file
$sql_file = 'hams_database_schema.sql';

if (!file_exists($sql_file)) {
    die("Error: SQL file '$sql_file' not found!\n");
}

$sql_content = file_get_contents($sql_file);

// Remove comments and empty lines for better processing
$sql_content = preg_replace('/--.*$/m', '', $sql_content);
$sql_content = preg_replace('/\/\*[\s\S]*?\*\//', '', $sql_content);
$sql_content = preg_replace('/^\s*$/m', '', $sql_content);

echo "HAMS Database Setup Script\n";
echo "===========================\n";
echo "Connecting to MySQL...\n";

// Connect to MySQL server (without selecting database initially)
try {
    $conn = new mysqli($host, $username, $password);
    
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error . "\n");
    }
    
    echo "✓ Connected to MySQL server successfully\n";
    
    // Create database if it doesn't exist
    echo "Creating database '$database'...\n";
    $create_db_sql = "CREATE DATABASE IF NOT EXISTS $database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
    
    if ($conn->query($create_db_sql) === TRUE) {
        echo "✓ Database '$database' created or already exists\n";
    } else {
        die("Error creating database: " . $conn->error . "\n");
    }
    
    // Select the database
    $conn->select_db($database);
    
    // Split SQL into individual statements
    $statements = array_filter(
        array_map('trim', explode(';', $sql_content)),
        function($stmt) {
            return !empty($stmt) && !preg_match('/^(USE|CREATE DATABASE)/i', $stmt);
        }
    );
    
    echo "Executing database schema...\n";
    $success_count = 0;
    $error_count = 0;
    $total_statements = count($statements);
    
    foreach ($statements as $index => $statement) {
        if (empty(trim($statement))) continue;
        
        try {
            if ($conn->query($statement) === TRUE) {
                $success_count++;
                echo "✓ Statement " . ($index + 1) . " executed successfully\n";
            } else {
                $error_count++;
                echo "✗ Statement " . ($index + 1) . " failed: " . $conn->error . "\n";
                echo "   Statement: " . substr($statement, 0, 100) . "...\n";
            }
        } catch (Exception $e) {
            $error_count++;
            echo "✗ Statement " . ($index + 1) . " exception: " . $e->getMessage() . "\n";
        }
    }
    
    echo "\nDatabase Setup Summary:\n";
    echo "=======================\n";
    echo "Total statements: $total_statements\n";
    echo "Successful: $success_count\n";
    echo "Failed: $error_count\n";
    
    if ($error_count == 0) {
        echo "\n🎉 HAMS Agricultural System Database created successfully!\n";
        
        // Verify key tables exist
        $tables_to_check = [
            'users', 'lands', 'crops', 'products', 
            'sales_transactions', 'grama_sewa_divisions'
        ];
        
        echo "\nVerifying core tables...\n";
        foreach ($tables_to_check as $table) {
            $result = $conn->query("SHOW TABLES LIKE '$table'");
            if ($result->num_rows > 0) {
                echo "✓ Table '$table' exists\n";
            } else {
                echo "✗ Table '$table' missing\n";
            }
        }
        
        // Check sample data
        echo "\nVerifying sample data...\n";
        $sample_checks = [
            'grama_sewa_divisions' => 'SELECT COUNT(*) FROM grama_sewa_divisions',
            'crop_categories' => 'SELECT COUNT(*) FROM crop_categories',
            'product_categories' => 'SELECT COUNT(*) FROM product_categories',
            'system_settings' => 'SELECT COUNT(*) FROM system_settings'
        ];
        
        foreach ($sample_checks as $table => $query) {
            $result = $conn->query($query);
            if ($result) {
                $count = $result->fetch_array()[0];
                echo "✓ Table '$table' has $count records\n";
            }
        }
        
        echo "\n✅ Database setup completed successfully!\n";
        echo "\nNext steps:\n";
        echo "1. Configure your application to use the database\n";
        echo "2. Set up user authentication\n";
        echo "3. Implement API endpoints\n";
        echo "4. Start the development server\n";
        
    } else {
        echo "\n⚠️  Database setup completed with errors. Please check the logs above.\n";
    }
    
} catch (Exception $e) {
    die("Error: " . $e->getMessage() . "\n");
} finally {
    if (isset($conn)) {
        $conn->close();
        echo "\nDatabase connection closed.\n";
    }
}
?>