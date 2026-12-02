

const { Builder, By, until } = require("selenium-webdriver");
const { pathToFileURL } = require("url");
const path = require("path");
const fs = require("fs");

// ======================================
// CARPETA DE EVIDENCIAS
// ======================================

const carpetaEvidencias = path.resolve(__dirname, "../Evidencias");

if (!fs.existsSync(carpetaEvidencias)) {
    fs.mkdirSync(carpetaEvidencias, { recursive: true });
}

// ======================================
// FUNCION PARA TOMAR CAPTURAS
// ======================================

async function tomarCaptura(driver, nombre) {
    try {
        const imagen = await driver.takeScreenshot();

        const rutaImagen = path.join(
            carpetaEvidencias,
            `${nombre}.png`
        );

        fs.writeFileSync(rutaImagen, imagen, "base64");

        console.log(`CAPTURA GUARDADA: ${nombre}.png`);

    } catch (error) {
        console.error("Error al guardar captura:", error.message);
    }
}

// ======================================
// EJECUTAR PRUEBAS AUTOMATIZADAS
// ======================================

async function ejecutarPruebas() {

    const driver = await new Builder()
        .forBrowser("chrome")
        .build();

    try {

        const pagina = pathToFileURL(
            path.resolve(__dirname, "../index.html")
        ).href;

        await driver.manage().window().maximize();
        await driver.get(pagina);

        // Limpiar datos anteriores
        await driver.executeScript(
            "localStorage.removeItem('taskflow_tasks');"
        );

        await driver.navigate().refresh();

        console.log("================================");
        console.log("INICIANDO PRUEBAS TASKFLOW");
        console.log("================================");

        // PRUEBA 1: LOGIN INCORRECTO

        await driver.findElement(By.id("loginEmail"))
            .sendKeys("admin@taskflow.com");

        await driver.findElement(By.id("loginPassword"))
            .sendKeys("ClaveIncorrecta");

        await driver.findElement(By.id("loginButton")).click();

        await driver.wait(
            until.elementIsVisible(
                await driver.findElement(By.id("loginError"))
            ),
            3000
        );

        await tomarCaptura(driver, "HU01_login_incorrecto");

        console.log("PRUEBA 1 APROBADA: Login incorrecto.");

        // PRUEBA 2: LOGIN CORRECTO

        await driver.findElement(By.id("loginEmail")).clear();

        await driver.findElement(By.id("loginEmail"))
            .sendKeys("admin@taskflow.com");

        await driver.findElement(By.id("loginPassword")).clear();

        await driver.findElement(By.id("loginPassword"))
            .sendKeys("TaskFlow123");

        await driver.findElement(By.id("loginButton")).click();

        await driver.wait(
            until.elementIsVisible(
                await driver.findElement(By.id("appContainer"))
            ),
            3000
        );

        await tomarCaptura(driver, "HU01_login_correcto");

        console.log("PRUEBA 2 APROBADA: Login correcto.");

        // PRUEBA 3: CAMPOS OBLIGATORIOS

        const validacion = await driver.executeScript(
            "return document.getElementById('taskForm').checkValidity();"
        );

        await tomarCaptura(
            driver,
            "HU02_validacion_campos_obligatorios"
        );

        console.log(
            validacion === false
                ? "PRUEBA 3 APROBADA: Campos obligatorios."
                : "PRUEBA 3 FALLIDA: Campos obligatorios."
        );

        // PRUEBA 4: CREAR TAREA

        await driver.findElement(By.id("taskName"))
            .sendKeys("Estudiar Selenium");

        await driver.findElement(By.id("taskDescription"))
            .sendKeys("Realizar pruebas automatizadas");

        await driver.findElement(By.id("taskDate"))
            .sendKeys("2026-12-20");

        await driver.findElement(By.id("taskPriority"))
            .sendKeys("Alta");

        await driver.findElement(By.id("submitButton")).click();

        await driver.wait(until.alertIsPresent(), 3000);
        await driver.switchTo().alert().accept();

        await driver.wait(
            until.elementLocated(By.css(".task-card")),
            3000
        );

        await tomarCaptura(driver, "HU02_crear_tarea");

        console.log("PRUEBA 4 APROBADA: Crear tarea.");

        // PRUEBA 5: CONSULTAR TAREA

        let tarea = await driver.findElement(By.css(".task-card"));
        let contenido = await tarea.getText();

        await tomarCaptura(driver, "HU03_consultar_tarea");

        console.log(
            contenido.includes("Estudiar Selenium")
                ? "PRUEBA 5 APROBADA: Consultar tarea."
                : "PRUEBA 5 FALLIDA: Consultar tarea."
        );

        // PRUEBA 6: EDITAR TAREA

        await driver.findElement(
            By.css(".task-card button[data-action='edit']")
        ).click();

        const nombre = await driver.findElement(By.id("taskName"));

        await nombre.clear();

        await nombre.sendKeys("Estudiar Selenium avanzado");

        await driver.findElement(By.id("submitButton")).click();

        await driver.wait(until.alertIsPresent(), 3000);
        await driver.switchTo().alert().accept();

        tarea = await driver.findElement(By.css(".task-card"));
        contenido = await tarea.getText();

        await tomarCaptura(driver, "HU04_editar_tarea");

        console.log(
            contenido.includes("Estudiar Selenium avanzado")
                ? "PRUEBA 6 APROBADA: Editar tarea."
                : "PRUEBA 6 FALLIDA: Editar tarea."
        );

        // PRUEBA 7: COMPLETAR TAREA

        await driver.findElement(
            By.css(".task-card button[data-action='complete']")
        ).click();

        tarea = await driver.findElement(By.css(".task-card"));
        contenido = await tarea.getText();

        await tomarCaptura(driver, "HU05_completar_tarea");

        console.log(
            contenido.includes("Completada")
                ? "PRUEBA 7 APROBADA: Completar tarea."
                : "PRUEBA 7 FALLIDA: Completar tarea."
        );

        // PRUEBA 8: ELIMINAR TAREA

        await driver.findElement(
            By.css(".task-card button[data-action='delete']")
        ).click();

        // Aceptar confirmación
        await driver.wait(until.alertIsPresent(), 3000);
        await driver.switchTo().alert().accept();

        // Aceptar mensaje de eliminación
        await driver.wait(until.alertIsPresent(), 3000);
        await driver.switchTo().alert().accept();

        await driver.wait(async () => {

            const tareas = await driver.findElements(
                By.css(".task-card")
            );

            return tareas.length === 0;

        }, 3000);

        await tomarCaptura(driver, "HU05_eliminar_tarea");

        console.log("PRUEBA 8 APROBADA: Eliminar tarea.");

        // PRUEBA 9: CERRAR SESION

        await driver.findElement(By.id("logoutButton")).click();

        await driver.wait(
            until.elementIsVisible(
                await driver.findElement(By.id("loginSection"))
            ),
            3000
        );

        await tomarCaptura(driver, "HU01_cerrar_sesion");

        console.log("PRUEBA 9 APROBADA: Cerrar sesión.");

        console.log("================================");
        console.log("PRUEBAS AUTOMATIZADAS FINALIZADAS");
        console.log("REVISA LA CARPETA EVIDENCIAS");
        console.log("================================");

    } catch (error) {

        console.error("ERROR EN LAS PRUEBAS:", error);

        await tomarCaptura(driver, "ERROR_ejecucion_pruebas");

    } finally {

        await driver.quit();

    }
}

// INICIAR PRUEBAS

ejecutarPruebas();
