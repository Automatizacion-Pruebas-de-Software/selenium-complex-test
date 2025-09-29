Iniciando pruebas de registro avanzado...
Paso 1: Navegando a la página de registro de prueba.
Paso 2: Cambiando al iframe principal.
Paso 3: Navegando al formulario de registro.
Paso 6: Validando el mensaje de éxito.
Pruebas de registro avanzado finalizadas.
# TOC
   - [Pruebas de regresión del formulario de registro avanzado](#pruebas-de-regresin-del-formulario-de-registro-avanzado)
<a name=""></a>
 
<a name="pruebas-de-regresin-del-formulario-de-registro-avanzado"></a>
# Pruebas de regresión del formulario de registro avanzado
Debería mostrar un mensaje de error si el apellido está vacío.

```js
async function() {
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
    }
```

