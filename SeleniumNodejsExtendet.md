# Ejemplo complejo de pruebas de regresión con Selenium y Node.js

Este ejemplo demuestra cómo realizar pruebas más avanzadas y robustas utilizando `selenium-webdriver` con Mocha, incluyendo la configuración para generar un reporte en formato Markdown. Se probará un escenario de registro de usuario con validaciones complejas.

## 1. Preparación del proyecto

1.  **Crea una carpeta** para tu proyecto, inicialízala y navega hasta ella en la terminal:
    ```bash
    mkdir selenium-complex-test
    cd selenium-complex-test
    npm init -y
    ```

2.  **Instala las dependencias**:
    -   `selenium-webdriver`: El cliente de Selenium.
    -   `mocha`: El framework de pruebas.
    -   `chai`: La librería de aserciones.
    -   `chromedriver`: El driver para el navegador Chrome.

    ```bash
    npm install selenium-webdriver mocha chai chromedriver --save-dev
    ```

3.  **Configura el script de pruebas** en `package.json` para usar el reportero de Markdown. El comando redirigirá la salida a un archivo `report.md`.
    ```json
    "scripts": {
      "test": "mocha tests/**/*.spec.js --reporter markdown > report.md"
    }
    ```

## 2. Creación del test de regresión avanzado

Este test automatiza un flujo de registro, interactuando con elementos complejos como *iframes* y tomando capturas de pantalla en caso de fallo. Usaremos un sitio web de demostración para el ejemplo.

1.  **Crea la estructura de carpetas**:
    ```bash
    mkdir tests
    ```

2.  **Crea el archivo de prueba** `tests/registro-avanzado.spec.js` con el siguiente contenido:

    **`tests/registro-avanzado.spec.js`**
    ```javascript
    const { Builder, By, Key, until } = require('selenium-webdriver');
    const { expect } = require('chai');
    const fs = require('fs');

    describe('Pruebas de regresión del formulario de registro avanzado', function() {
        this.timeout(40000); // Aumenta el tiempo de espera
        let driver;

        // Se ejecuta una vez antes de todas las pruebas
        before(async function() {
            driver = await new Builder().forBrowser('chrome').build();
            console.log("Iniciando pruebas de registro avanzado...");
        });

        // Se ejecuta una vez después de todas las pruebas
        after(async function() {
            await driver.quit();
            console.log("Pruebas de registro avanzado finalizadas.");
        });

        // Caso de prueba principal: registro exitoso
        it('Debería completar el formulario de registro y validar el éxito', async function() {
            try {
                console.log("Paso 1: Navegando a la página de registro de prueba.");
                await driver.get('https://demoqa.com/frames'); // Sitio de ejemplo

                // Manejo de iframes: Cambiar al iframe principal
                console.log("Paso 2: Cambiando al iframe principal.");
                const mainFrame = await driver.findElement(By.id('frame1'));
                await driver.switchTo().frame(mainFrame);
                
                // Interactuar con un elemento dentro del iframe
                const heading = await driver.wait(until.elementLocated(By.id('sampleHeading')), 10000);
                const text = await heading.getText();
                expect(text).to.include('This is a sample page');

                // Volver al contexto original
                await driver.switchTo().defaultContent();

                // Navegar a otra sección del sitio para simular el siguiente paso
                console.log("Paso 3: Navegando al formulario de registro.");
                await driver.get('https://demoqa.com/automation-practice-form');

                // Completar campos del formulario
                await driver.findElement(By.id('firstName')).sendKeys('Juan');
                await driver.findElement(By.id('lastName')).sendKeys('Perez');
                
                // 4. Interactuar con radio buttons
                const gender = await driver.findElement(By.xpath("//label[text()='Male']"));
                await driver.executeScript("arguments[0].click();", gender);

                // 5. Espera explícita para que un elemento sea visible
                const submitBtn = await driver.wait(until.elementLocated(By.id('submit')), 10000);
                await driver.executeScript("arguments[0].click();", submitBtn);

                // Validar la aparición de la modal de éxito
                console.log("Paso 6: Validando el mensaje de éxito.");
                const modal = await driver.wait(until.elementLocated(By.css('.modal-content')), 10000);
                expect(await modal.isDisplayed()).to.be.true;

            } catch (error) {
                // Captura de pantalla en caso de fallo
                const screenshot = await driver.takeScreenshot();
                fs.writeFileSync('error_screenshot.png', screenshot, 'base64');
                console.error('Error durante la ejecución del test. Se ha guardado una captura de pantalla en "error_screenshot.png".', error);
                throw error;
            }
        });

        // Caso de prueba adicional para validación de datos
        it('Debería mostrar un mensaje de error si el apellido está vacío', async function() {
            try {
                // Navegar al formulario
                await driver.get('https://demoqa.com/automation-practice-form');

                // Rellenar solo el primer nombre
                await driver.findElement(By.id('firstName')).sendKeys('Maria');

                // Enviar el formulario
                const submitBtn = await driver.findElement(By.id('submit'));
                await driver.executeScript("arguments[0].click();", submitBtn);

                // Validar que el modal de éxito no aparece
                const modals = await driver.findElements(By.css('.modal-content'));
                expect(modals.length).to.equal(0);

            } catch (error) {
                console.error('Error durante el test de validación de apellido.', error);
                throw error;
            }
        });
    });
    ```

## 3. Explicación paso a paso de las funcionalidades avanzadas

1.  **Manejo de `iframes`**:
    *   `driver.switchTo().frame(mainFrame)`: Cambia el contexto de WebDriver al `iframe` especificado, lo que te permite interactuar con los elementos que están dentro de él.
    *   `driver.switchTo().defaultContent()`: Vuelve a cambiar el contexto a la ventana principal, lo cual es crucial para interactuar con elementos que están fuera del `iframe`.

2.  **Capturas de pantalla en caso de fallo**:
    *   Se envuelve la lógica del test en un bloque `try...catch`.
    *   Si ocurre un error, el bloque `catch` ejecuta `await driver.takeScreenshot()` para tomar una captura.
    *   `fs.writeFileSync('error_screenshot.png', screenshot, 'base64')`: Usa el módulo `fs` de Node.js para guardar la captura en un archivo PNG, lo que facilita la depuración de los fallos.

3.  **Ejecución de scripts de JavaScript**:
    *   `driver.executeScript("arguments[0].click();", gender)`: En algunos casos, el método `click()` de Selenium puede no funcionar correctamente, especialmente con elementos que no son botones estándar. `executeScript()` permite ejecutar JavaScript directamente en el navegador, lo que a menudo resuelve estos problemas.

4.  **Uso de `before()` y `after()`**:
    *   `before()` y `after()` (en lugar de `beforeEach` y `afterEach`) se utilizan para inicializar y cerrar el navegador una única vez para todo el conjunto de pruebas (`describe`), lo que acelera la ejecución.

5.  **Validaciones de visibilidad y existencia**:
    *   `expect(await modal.isDisplayed()).to.be.true`: Verifica que el elemento `modal` es visible para el usuario.
    *   `await driver.findElements(...)`: En lugar de `findElement`, se usa `findElements`, que devuelve un *array*. Esto permite verificar que no se encontró ningún elemento (`.length === 0`), lo que es útil para validar la ausencia de elementos, como un modal de éxito cuando se espera un error.

## 4. Generación del reporte en formato Markdown

1.  **Ejecuta las pruebas** con el comando configurado en `package.json`:
    ```bash
    npm test
    ```
2.  **Resultado**: Después de la ejecución, se generará el archivo `report.md` en la raíz de tu proyecto, que contendrá un reporte legible de los resultados de tus pruebas. En caso de fallo, también encontrarás un archivo de captura de pantalla (`error_screenshot.png`) con la imagen del error.
