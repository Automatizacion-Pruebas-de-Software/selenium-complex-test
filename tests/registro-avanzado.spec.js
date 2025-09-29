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