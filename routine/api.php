<?php
$dataFile = 'data.json';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  if (file_exists($dataFile)) {
    echo file_get_contents($dataFile);
  } else {
    echo json_encode([]);
  }
  exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $json = file_get_contents('php://input');
  file_put_contents($dataFile, $json);
  echo json_encode(['success' => true]);
  exit;
}
?>
