<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    throw new RuntimeException('The private database configuration is missing.');
}

$config = require $configPath;
foreach (['db_host', 'db_name', 'db_user', 'db_password'] as $key) {
    if (!isset($config[$key]) || !is_string($config[$key]) || $config[$key] === '') {
        throw new RuntimeException("The database setting '{$key}' is missing.");
    }
}

$pdo = new PDO(
    'mysql:host=' . $config['db_host'] . ';dbname=' . $config['db_name'] . ';charset=utf8mb4',
    $config['db_user'],
    $config['db_password'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false]
);

$backupDirectory = dirname(__DIR__) . '/private-backups';
if (!is_dir($backupDirectory) && !mkdir($backupDirectory, 0700, true) && !is_dir($backupDirectory)) {
    throw new RuntimeException('Could not create the private backup directory.');
}
if (is_link($backupDirectory)) {
    throw new RuntimeException('The private backup directory must not be a symbolic link.');
}
chmod($backupDirectory, 0700);

$timestamp = gmdate('Y-m-d-His');
$filename = "kbp-database-{$timestamp}.sql.gz";
$temporaryPath = $backupDirectory . '/' . $filename . '.tmp';
$finalPath = $backupDirectory . '/' . $filename;
$archive = gzopen($temporaryPath, 'wb9');
if ($archive === false) {
    throw new RuntimeException('Could not open the compressed backup file.');
}

$write = static function (string $content) use ($archive): void {
    if (gzwrite($archive, $content) !== strlen($content)) {
        throw new RuntimeException('Could not write the complete database backup.');
    }
};

try {
    $write("-- KBP E-Office database backup {$timestamp} UTC\n");
    $write("SET FOREIGN_KEY_CHECKS=0;\n");

    $tables = $pdo->query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")->fetchAll(PDO::FETCH_COLUMN);
    foreach ($tables as $table) {
        $quotedTable = '`' . str_replace('`', '``', (string)$table) . '`';
        $schema = $pdo->query("SHOW CREATE TABLE {$quotedTable}")->fetch(PDO::FETCH_NUM);
        if (!isset($schema[1]) || !is_string($schema[1])) {
            throw new RuntimeException("Could not read the schema for table '{$table}'.");
        }

        $write("\nDROP TABLE IF EXISTS {$quotedTable};\n{$schema[1]};\n");

        $binaryColumns = [];
        foreach ($pdo->query("SHOW FULL COLUMNS FROM {$quotedTable}")->fetchAll(PDO::FETCH_ASSOC) as $column) {
            if (preg_match('/(?:tinyblob|mediumblob|longblob|blob|varbinary|binary)/i', (string)$column['Type'])) {
                $binaryColumns[(string)$column['Field']] = true;
            }
        }

        $statement = $pdo->query("SELECT * FROM {$quotedTable}");
        while ($row = $statement->fetch(PDO::FETCH_ASSOC)) {
            $columns = array_keys($row);
            $quotedColumns = array_map(
                static fn(string $column): string => '`' . str_replace('`', '``', $column) . '`',
                $columns
            );
            $values = [];
            foreach ($row as $column => $value) {
                if ($value === null) {
                    $values[] = 'NULL';
                } elseif (isset($binaryColumns[$column])) {
                    $values[] = "FROM_BASE64('" . base64_encode((string)$value) . "')";
                } else {
                    $quotedValue = $pdo->quote((string)$value);
                    if ($quotedValue === false) {
                        throw new RuntimeException("Could not encode a value from table '{$table}'.");
                    }
                    $values[] = $quotedValue;
                }
            }
            $write(
                "INSERT INTO {$quotedTable} (" . implode(',', $quotedColumns) . ') VALUES (' .
                implode(',', $values) . ");\n"
            );
        }
        $statement->closeCursor();
    }

    $write("\nSET FOREIGN_KEY_CHECKS=1;\n");
    if (!gzclose($archive)) {
        throw new RuntimeException('Could not finalize the compressed backup.');
    }
    $archive = null;

    if (!rename($temporaryPath, $finalPath)) {
        throw new RuntimeException('Could not finalize the database backup file.');
    }
    chmod($finalPath, 0600);

    $cutoff = time() - (60 * 86400);
    $removed = 0;
    foreach (new DirectoryIterator($backupDirectory) as $entry) {
        if ($entry->isFile() && preg_match('/^kbp-database-\d{4}-\d{2}-\d{2}-\d{6}\.sql\.gz$/', $entry->getFilename())
            && $entry->getMTime() < $cutoff && unlink($entry->getPathname())) {
            $removed++;
        }
    }

    printf("Created %s (%d bytes); removed %d expired backup(s).\n", $filename, filesize($finalPath), $removed);
} catch (Throwable $error) {
    if (is_resource($archive)) {
        gzclose($archive);
    }
    if (is_file($temporaryPath)) {
        unlink($temporaryPath);
    }
    throw $error;
}
