const { Builder, By } = require("selenium-webdriver");
const path = require("path");
const { pathToFileURL } = require("url");

async function testeLogin(){

    let driver = await new Builder().forBrowser("chrome").build();

    try{

        const caminhoIndex = pathToFileURL(path.join(__dirname, "index.html")).href;

        await driver.get(caminhoIndex);

        await driver.findElement(By.id("usuario")).sendKeys("admin");

        await driver.findElement(By.id("senha")).sendKeys("123");

        await driver.findElement(By.tagName("button")).click();

        await driver.sleep(2000);

        let mensagem = await driver.findElement(By.id("mensagem")).getText();

        console.log("Resultado:", mensagem);

    }catch(erro){

        console.log("Erro:", erro);

    }finally{

        await driver.quit();

    }

}

testeLogin();
