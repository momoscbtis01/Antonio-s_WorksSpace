<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

mysqli_report(MYSQLI_REPORT_OFF);

$host = "127.0.0.1";
$puerto = 3306;
$usuario = "root";
$password = "";
$bd = "antonios_workspace";

$conn = @new mysqli($host, $usuario, $password, $bd, $puerto);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "Error de conexion: " . $conn->connect_error]);
    exit;
}

$conn->set_charset("utf8mb4");

$rawInput = file_get_contents("php://input");
$datos = json_decode($rawInput, true);
if (!is_array($datos)) {
    $datos = [];
}
$accion = $_GET["accion"] ?? ($datos["accion"] ?? "");

switch ($accion) {

    case "registro":
        $username = trim($datos["username"] ?? "");
        $correo   = trim($datos["correo"] ?? "");
        $pass     = $datos["password"] ?? "";
        $foto     = trim($datos["foto"] ?? "") !== "" ? trim($datos["foto"]) : "Antonio pancita arriba.jpeg";

        if ($username === "" || $correo === "" || $pass === "") {
            echo json_encode(["ok" => false, "error" => "Datos incompletos"]);
            break;
        }

        $stmtCheck = $conn->prepare("SELECT id_usuario FROM usuarios WHERE username = ? OR correo = ? LIMIT 1");
        if (!$stmtCheck) {
            echo json_encode(["ok" => false, "error" => "Error en consulta: " . $conn->error]);
            break;
        }
        $stmtCheck->bind_param("ss", $username, $correo);
        $stmtCheck->execute();
        $existe = $stmtCheck->get_result()->fetch_assoc();
        $stmtCheck->close();

        if ($existe) {
            echo json_encode(["ok" => false, "error" => "El usuario o correo ya esta registrado"]);
            break;
        }

        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $stmt = $conn->prepare("INSERT INTO usuarios (username, correo, password_hash, foto_perfil) VALUES (?, ?, ?, ?)");
        if (!$stmt) {
            echo json_encode(["ok" => false, "error" => "Error al preparar registro: " . $conn->error]);
            break;
        }
        $stmt->bind_param("ssss", $username, $correo, $hash, $foto);

        if ($stmt->execute()) {
            $nuevoId = $conn->insert_id;
            echo json_encode([
                "ok" => true,
                "id_usuario" => $nuevoId,
                "usuario" => [
                    "id_usuario" => $nuevoId,
                    "username" => $username,
                    "correo" => $correo,
                    "foto_perfil" => $foto,
                    "codigo_nivel_actual" => "A1",
                    "puntos_totales" => 0,
                    "total_lecciones" => 0,
                    "historial" => []
                ]
            ]);
        } else {
            echo json_encode(["ok" => false, "error" => $stmt->error]);
        }
        $stmt->close();
        break;

    case "login":
        $usuario_o_correo = trim($datos["usuario"] ?? "");
        $pass             = $datos["password"] ?? "";

        if ($usuario_o_correo === "" || $pass === "") {
            echo json_encode(["ok" => false, "error" => "Completa todos los campos"]);
            break;
        }

        $stmt = $conn->prepare("SELECT id_usuario, username, correo, password_hash, foto_perfil, codigo_nivel_actual, puntos_totales FROM usuarios WHERE username = ? OR correo = ? LIMIT 1");
        if (!$stmt) {
            echo json_encode(["ok" => false, "error" => "Error en consulta: " . $conn->error]);
            break;
        }
        $stmt->bind_param("ss", $usuario_o_correo, $usuario_o_correo);
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if ($user && password_verify($pass, $user["password_hash"])) {
            unset($user["password_hash"]);
            echo json_encode(["ok" => true, "usuario" => $user]);
        } else {
            echo json_encode(["ok" => false, "error" => "Usuario o contraseña incorrectos"]);
        }
        break;

    case "actualizar_foto":
        $id_usuario  = intval($datos["id_usuario"] ?? 0);
        $foto_perfil = trim($datos["foto_perfil"] ?? "");

        if ($id_usuario <= 0 || $foto_perfil === "") {
            echo json_encode(["ok" => false, "error" => "Datos incompletos"]);
            break;
        }

        $stmt = $conn->prepare("UPDATE usuarios SET foto_perfil = ? WHERE id_usuario = ?");
        $stmt->bind_param("si", $foto_perfil, $id_usuario);

        if ($stmt->execute()) {
            echo json_encode(["ok" => true, "foto_perfil" => $foto_perfil]);
        } else {
            echo json_encode(["ok" => false, "error" => $stmt->error]);
        }
        $stmt->close();
        break;

    case "seleccion_listening":
        $id_usuario = intval($datos["id_usuario"] ?? 0);
        $nivel      = $datos["nivel"] ?? "A1-A2";
        $codigo_bd  = ($nivel === "B1-B2") ? "B1" : (($nivel === "C1-C2") ? "C1" : "A1");

        if ($id_usuario > 0) {
            $stmt = $conn->prepare("UPDATE usuarios SET codigo_nivel_actual = ? WHERE id_usuario = ?");
            $stmt->bind_param("si", $codigo_bd, $id_usuario);
            $stmt->execute();
            $stmt->close();
        }
        echo json_encode(["ok" => true]);
        break;

    case "guardar_listening":
        $id_usuario   = intval($datos["id_usuario"] ?? 0);
        $id_historia  = trim($datos["id_historia"] ?? "");
        $aciertos     = intval($datos["aciertos"] ?? 0);
        $total        = intval($datos["total_preguntas"] ?? 5);
        $calificacion = floatval($datos["calificacion_sobre_100"] ?? 0);

        if ($id_usuario <= 0 || $id_historia === "") {
            echo json_encode(["ok" => false, "error" => "Datos incompletos"]);
            break;
        }

        $stmt = $conn->prepare("INSERT INTO intentos_listening (id_usuario, id_historia, aciertos, total_preguntas, calificacion_sobre_100) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("isiid", $id_usuario, $id_historia, $aciertos, $total, $calificacion);

        echo json_encode($stmt->execute() ? ["ok" => true] : ["ok" => false, "error" => $stmt->error]);
        $stmt->close();
        break;

    case "guardar_reading":
        $id_usuario = intval($datos["id_usuario"] ?? 0);
        $slug_nivel = $datos["slug_nivel"] ?? "";
        $aciertos   = intval($datos["aciertos"] ?? 0);
        $total      = intval($datos["total_preguntas"] ?? 5);

        $stmtLec = $conn->prepare("SELECT id_lectura FROM lecturas_reading WHERE slug_nivel = ?");
        $stmtLec->bind_param("s", $slug_nivel);
        $stmtLec->execute();
        $filaLec = $stmtLec->get_result()->fetch_assoc();
        $stmtLec->close();

        if (!$filaLec) {
            echo json_encode(["ok" => false, "error" => "Lectura no encontrada"]);
            break;
        }

        $id_lectura = intval($filaLec["id_lectura"]);
        $stmt = $conn->prepare("INSERT INTO intentos_reading (id_usuario, id_lectura, aciertos, total_preguntas) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("iiii", $id_usuario, $id_lectura, $aciertos, $total);

        echo json_encode($stmt->execute() ? ["ok" => true] : ["ok" => false, "error" => $stmt->error]);
        $stmt->close();
        break;

    case "guardar_writing":
        $id_usuario      = intval($datos["id_usuario"] ?? 0);
        $codigo_nivel    = $datos["codigo_nivel"] ?? "A1";
        $texto_redactado = $datos["texto_redactado"] ?? "";
        $palabras        = intval($datos["conteo_palabras"] ?? 0);
        $oraciones       = intval($datos["conteo_oraciones"] ?? 0);
        $caracteres      = intval($datos["conteo_caracteres"] ?? 0);
        $calificacion    = floatval($datos["calificacion"] ?? 0);
        $retro           = $datos["retroalimentacion"] ?? "";

        $stmt = $conn->prepare("INSERT INTO entregas_writing (id_usuario, codigo_nivel, texto_redactado, conteo_palabras, conteo_oraciones, conteo_caracteres, calificacion, retroalimentacion) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("issiiids", $id_usuario, $codigo_nivel, $texto_redactado, $palabras, $oraciones, $caracteres, $calificacion, $retro);

        echo json_encode($stmt->execute() ? ["ok" => true] : ["ok" => false, "error" => $stmt->error]);
        $stmt->close();
        break;

    case "perfil":
        $id_usuario = intval($_GET["id_usuario"] ?? ($datos["id_usuario"] ?? 0));
        $stmt = $conn->prepare("SELECT * FROM vista_perfil_usuario WHERE id_usuario = ?");
        $stmt->bind_param("i", $id_usuario);
        $stmt->execute();
        $usuario = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$usuario) {
            echo json_encode(["ok" => false, "error" => "Usuario no encontrado"]);
            break;
        }

        $historial = [];
        $puntosTotales = 0;

        $stmtList = $conn->prepare("SELECT i.id_intento, i.id_historia, i.calificacion_sobre_100, i.fecha_intento, h.titulo FROM intentos_listening i LEFT JOIN historias_listening h ON i.id_historia = h.id_historia WHERE i.id_usuario = ? ORDER BY i.fecha_intento ASC, i.id_intento ASC");
        if ($stmtList) {
            $stmtList->bind_param("i", $id_usuario);
            $stmtList->execute();
            $resList = $stmtList->get_result();
            while ($fila = $resList->fetch_assoc()) {
                $pts = intval(round(floatval($fila["calificacion_sobre_100"] ?? 0)));
                $puntosTotales += $pts;
                $titulo = !empty($fila["titulo"]) ? $fila["titulo"] : ($fila["id_historia"] ?? "Leccion");
                $historial[] = [
                    "titulo" => "Listening - " . $titulo,
                    "puntos" => $pts,
                    "fecha" => $fila["fecha_intento"]
                ];
            }
            $stmtList->close();
        }

        $stmtRead = $conn->prepare("SELECT ir.id_intento_reading, ir.aciertos, ir.total_preguntas, ir.fecha_intento, lr.titulo FROM intentos_reading ir LEFT JOIN lecturas_reading lr ON ir.id_lectura = lr.id_lectura WHERE ir.id_usuario = ? ORDER BY ir.fecha_intento ASC, ir.id_intento_reading ASC");
        if ($stmtRead) {
            $stmtRead->bind_param("i", $id_usuario);
            $stmtRead->execute();
            $resRead = $stmtRead->get_result();
            while ($fila = $resRead->fetch_assoc()) {
                $totalP = max(1, intval($fila["total_preguntas"] ?? 5));
                $pts = intval(round((intval($fila["aciertos"] ?? 0) / $totalP) * 100));
                $puntosTotales += $pts;
                $titulo = !empty($fila["titulo"]) ? $fila["titulo"] : "Reading";
                $historial[] = [
                    "titulo" => "Reading - " . $titulo,
                    "puntos" => $pts,
                    "fecha" => $fila["fecha_intento"]
                ];
            }
            $stmtRead->close();
        }

        $stmtWrit = $conn->prepare("SELECT ew.id_entrega, ew.codigo_nivel, ew.calificacion, ew.fecha_entrega, tw.prompt_texto FROM entregas_writing ew LEFT JOIN temas_writing tw ON ew.id_tema = tw.id_tema WHERE ew.id_usuario = ? ORDER BY ew.fecha_entrega ASC, ew.id_entrega ASC");
        if ($stmtWrit) {
            $stmtWrit->bind_param("i", $id_usuario);
            $stmtWrit->execute();
            $resWrit = $stmtWrit->get_result();
            while ($fila = $resWrit->fetch_assoc()) {
                $pts = intval(round(floatval($fila["calificacion"] ?? 0)));
                $puntosTotales += $pts;
                $tema = !empty($fila["prompt_texto"]) ? $fila["prompt_texto"] : ("Nivel " . ($fila["codigo_nivel"] ?? "A1"));
                $historial[] = [
                    "titulo" => "Writing - " . $tema,
                    "puntos" => $pts,
                    "fecha" => $fila["fecha_entrega"]
                ];
            }
            $stmtWrit->close();
        }

        $stmtSpeak = $conn->prepare("SELECT ps.id_practica, ps.pronunciacion_correcta, ps.fecha_practica, es.texto_objetivo FROM practicas_speaking ps LEFT JOIN ejercicios_speaking es ON ps.id_ejercicio_speaking = es.id_ejercicio_speaking WHERE ps.id_usuario = ? ORDER BY ps.fecha_practica ASC, ps.id_practica ASC");
        if ($stmtSpeak) {
            $stmtSpeak->bind_param("i", $id_usuario);
            $stmtSpeak->execute();
            $resSpeak = $stmtSpeak->get_result();
            while ($fila = $resSpeak->fetch_assoc()) {
                $pts = !empty($fila["pronunciacion_correcta"]) ? 100 : 0;
                $puntosTotales += $pts;
                $ej = !empty($fila["texto_objetivo"]) ? $fila["texto_objetivo"] : "Speaking";
                $historial[] = [
                    "titulo" => "Speaking - " . $ej,
                    "puntos" => $pts,
                    "fecha" => $fila["fecha_practica"]
                ];
            }
            $stmtSpeak->close();
        }

        usort($historial, function ($a, $b) {
            return strcmp($a["fecha"] ?? "", $b["fecha"] ?? "");
        });

        $totalLecciones = count($historial);
        if ($totalLecciones === 0) {
            $totalLecciones = intval($usuario["total_lecciones_hechas"] ?? 0);
        }

        $nivelCalculado = "A1";
        if ($totalLecciones > 0) {
            if ($puntosTotales >= 1500) {
                $nivelCalculado = "C1";
            } elseif ($puntosTotales >= 600) {
                $nivelCalculado = "B1";
            } elseif ($puntosTotales >= 250) {
                $nivelCalculado = "A2";
            } else {
                $nivelCalculado = $usuario["codigo_nivel_actual"] ?: "A1";
            }
        }

        $stmtUpd = $conn->prepare("UPDATE usuarios SET puntos_totales = ?, codigo_nivel_actual = ? WHERE id_usuario = ?");
        if ($stmtUpd) {
            $stmtUpd->bind_param("isi", $puntosTotales, $nivelCalculado, $id_usuario);
            $stmtUpd->execute();
            $stmtUpd->close();
        }

        $stmtNiv = $conn->prepare("SELECT nombre_nivel FROM niveles WHERE codigo_nivel = ? LIMIT 1");
        if ($stmtNiv) {
            $stmtNiv->bind_param("s", $nivelCalculado);
            $stmtNiv->execute();
            $filaNiv = $stmtNiv->get_result()->fetch_assoc();
            if ($filaNiv && !empty($filaNiv["nombre_nivel"])) {
                $usuario["nombre_nivel"] = $filaNiv["nombre_nivel"];
            }
            $stmtNiv->close();
        }

        $usuario["codigo_nivel_actual"] = $nivelCalculado;
        $usuario["total_lecciones"] = $totalLecciones;
        $usuario["puntos_totales"] = $puntosTotales;
        $usuario["historial"] = $historial;

        echo json_encode(["ok" => true, "usuario" => $usuario]);
        break;

    case "guardar_speaking":
        $id_usuario         = intval($datos["id_usuario"] ?? 0);
        $codigo_nivel       = trim($datos["codigo_nivel"] ?? "A1");
        $numero_ejercicio   = intval($datos["numero_ejercicio"] ?? 1);
        $transcripcion_user = trim($datos["transcripcion_usuario"] ?? "");
        $es_correcta        = !empty($datos["es_correcta"]) ? 1 : 0;

        if ($id_usuario <= 0) {
            echo json_encode(["ok" => false, "error" => "Usuario no valido"]);
            break;
        }

        $stmtEj = $conn->prepare("SELECT id_ejercicio_speaking FROM ejercicios_speaking WHERE codigo_nivel = ? AND numero_orden = ? LIMIT 1");
        $stmtEj->bind_param("si", $codigo_nivel, $numero_ejercicio);
        $stmtEj->execute();
        $filaEj = $stmtEj->get_result()->fetch_assoc();
        $stmtEj->close();

        if (!$filaEj) {
            echo json_encode(["ok" => false, "error" => "Ejercicio de speaking no encontrado"]);
            break;
        }

        $id_ejercicio = intval($filaEj["id_ejercicio_speaking"]);
        $stmt = $conn->prepare("INSERT INTO practicas_speaking (id_usuario, id_ejercicio_speaking, transcripcion_usuario, pronunciacion_correcta) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("iisi", $id_usuario, $id_ejercicio, $transcripcion_user, $es_correcta);

        echo json_encode($stmt->execute() ? ["ok" => true] : ["ok" => false, "error" => $stmt->error]);
        $stmt->close();
        break;

    default:
        echo json_encode(["ok" => false, "error" => "Accion no valida"]);
        break;
}

$conn->close();