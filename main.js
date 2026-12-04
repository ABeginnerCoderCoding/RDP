const ClassifyURL = "https://teachablemachine.withgoogle.com/models/FCkrsWnn4/";
const submitButton = document.getElementById('submitButton');
const deleteButton = document.getElementById('remove-photo')
deleteButton.addEventListener("click", removePhoto)
let totalSugar = 0

async function removePhoto() {
    document.getElementById("drink-photo").value = "";
    URL.revokeObjectURL(preview.src);
    preview.removeAttribute("src");
    preview.hidden = true;
    deleteButton.hidden = true;
    document.getElementById("results").hidden = true;
}

document.getElementById("drink-form").addEventListener("submit", async function (event) {

    event.preventDefault();

    const loader = document.getElementById("sip-loader");

    // Prevent multiple submissions
    if (submitButton.disabled) return;

    // Show the loading screen
    loader.hidden = false;
    submitButton.disabled = true;

    document.body.classList.add("sip-is-loading");

    try {

        // Allow the loading screen to appear
        await new Promise(resolve =>
            requestAnimationFrame(() =>
                requestAnimationFrame(resolve)
            )
        );

        // Run the existing sugar calculation
        await determineSugar();

    } catch (error) {

        console.error(error);

        alert("Oops! We spilled a little science. Please try again!");

    } finally {

        // Hide loading screen after calculation
        loader.hidden = true;
        submitButton.disabled = false;

        document.body.classList.remove("sip-is-loading");

    }

});

const preview = document.getElementById("photo-preview")
document.getElementById("drink-photo").addEventListener('change', previewImage)
let top3, model, maxPredictions;
let estimatedSugar = 0

async function previewImage() {
    // Display image uploaded by user (ill do webcam later since thats a bit more tricky)
    preview.src = URL.createObjectURL(document.getElementById("drink-photo").files[0]);
    preview.style.display = 'block';
    preview.hidden = false
    console.log("Image uploaded")
    deleteButton.hidden = false

}

async function correctWater(brix) {
    //Apply correction for water-based drinks
    let corrected = (brix + 1.33333) / 1.33333
    if (corrected < 0) {
        corrected = 0
    }
    return corrected
}

async function correctTea(brix) {
    //Apply correction for tea-based drinks
    let corrected = (brix - 0.11436) / 1.00391
    if (corrected < 0) {
        corrected = 0
    }
    return corrected
}

async function correctElectrolyte(brix) {
    //Apply correction for electrolyte drinks
    let corrected = (brix - 0.426525) / 0.941917
    if (corrected < 0) {
        corrected = 0
    }
    return corrected
}

async function correctFruit(brix) {
    //Apply correction for fruit-based drinks
    let corrected = (brix - 3.26104) / 0.844217
    if (corrected < 0) {
        corrected = 0
    }
    return corrected
}

async function correctMilk(brix) {
    //Apply correction for milk-based drinks
    let corrected = Math.exp((brix - 4.18839) / 4.44475)
    if (corrected < 0) {
        corrected = 0
    }
    return corrected
}

async function determineBand(sugar) {
    let band = ""
    if (sugar <= 1) {
        band = "A"
    }
    else if (sugar <= 5) {
        band = "B"
    }
    else if (sugar <= 10) {
        band = "C"
    }
    else {
        band = "D"
    }
    return band
}

async function suggestion(sugar) {
    console.log(sugar)
    if (top3[0].className == "Water-based sweetened drinks" && sugar == 0 && top3[0].probability > 0.9) {
        document.getElementById("suggestion").innerHTML = "Is this water? You should drink more of it!"
        console.log('test')
    }
    else if (sugar > 5) {
        if (top3[0].className == "Water-based sweetened drinks") {
            document.getElementById("suggestion").innerHTML = "Try out zero-sugar soft drinks, or making your own unsweetened flavoured water!"
        }
        else if (top3[0].className == "Tea-based drinks") {
            document.getElementById("suggestion").innerHTML = "Try out unsweetened tea, such as brewing your own tea without adding sugar!"
        }
        else if (top3[0].className == "Electrolyte drinks") {
            document.getElementById("suggestion").innerHTML = "Try out plain water or electrolyte drinks that are lower or have no sugar!"
        }
        else if (top3[0].className == "Fruit-based drinks") {
            document.getElementById("suggestion").innerHTML = "Try eating whole fruits instead or drinking a moderate amount of fruit juice!"
        }
        else if (top3[0].className == "Milk and protein-based drinks") {
            document.getElementById("suggestion").innerHTML = "Try out different types of plain milk, like soy milk or cow's milk!"
        }
    }
    else if (totalSugar > 20) {
        document.getElementById("suggestion").innerHTML = "Try reducing your sugar intake by reducing the volume you drink!"
    }
    else if (sugar < 1) {
        document.getElementById("suggestion").innerHTML = "Your drink is estimated to be very low in sugar! Enjoy~"
    }
    else if (sugar <= 5) {
        document.getElementById("suggestion").innerHTML = "Your drink is estimated to be relatively low in sugar but remember to drink in moderation!"
    }

}

async function determineSugar() {
    document.getElementById("results").hidden = true
    estimatedSugar = 0;
    totalSugar = 0;
    //Determine the sugar value
    if (document.getElementById("volume").value == "") {
        document.getElementById("out-volume").innerHTML = "-"
    }
    else {
        document.getElementById("out-volume").innerHTML = document.getElementById("volume").value + " ml"
    }
    document.getElementById("out-brix").innerHTML = document.getElementById("brix").value
    let brixReading = Number(document.getElementById("brix").value)
    await classifyType()
    // run classifyType(), returns the top 3 beverage catergories and their confidence level
    // If the drink type is that, apply corresponding corrective equation
    if (top3[0].className == "Water-based sweetened drinks") {
        estimatedSugar += (top3[0].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctWater(brixReading)
    }
    else if (top3[0].className == "Tea-based sweetened drinks") {
        estimatedSugar += (top3[0].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctTea(brixReading)
    }
    else if (top3[0].className == "Electrolyte drinks") {
        estimatedSugar += (top3[0].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctElectrolyte(brixReading)
    }
    else if (top3[0].className == "Fruit-based drinks") {
        estimatedSugar += (top3[0].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctFruit(brixReading)
        console.log(estimatedSugar)
    }
    else {
        estimatedSugar += (top3[0].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctMilk(brixReading)
    }
    console.log(estimatedSugar)
    if (top3[1].className == "Water-based sweetened drinks") {
        estimatedSugar += (top3[1].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctWater(brixReading)
    }
    else if (top3[1].className == "Tea-based sweetened drinks") {
        estimatedSugar += (top3[1].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctTea(brixReading)
    }
    else if (top3[1].className == "Electrolyte drinks") {
        estimatedSugar += (top3[1].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctElectrolyte(brixReading)
    }
    else if (top3[1].className == "Fruit-based drinks") {
        estimatedSugar += (top3[1].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctFruit(brixReading)
    }
    else {
        estimatedSugar += (top3[1].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctMilk(brixReading)
    }
    console.log(estimatedSugar)
    if (top3[2].className == "Water-based sweetened drinks") {
        estimatedSugar += (top3[2].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctWater(brixReading)
    }
    else if (top3[2].className == "Tea-based sweetened drinks") {
        estimatedSugar += (top3[2].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctTea(brixReading)
    }
    else if (top3[2].className == "Electrolyte drinks") {
        estimatedSugar += (top3[2].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctElectrolyte(brixReading)
    }
    else if (top3[2].className == "Fruit-based drinks") {
        estimatedSugar += (top3[2].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctFruit(brixReading)
    }
    else {
        estimatedSugar += (top3[2].probability / (top3[0].probability + top3[1].probability + top3[2].probability)) * await correctMilk(brixReading)
    }
    console.log(estimatedSugar)
    if (document.getElementById("brix").value == 0) {
        estimatedSugar = 0
    }
    if (estimatedSugar < 0) {
        estimatedSugar = 0
    }
    document.getElementById("out-grade").innerHTML = await determineBand(estimatedSugar)
    document.getElementById("out-sugar").innerHTML = Math.round(estimatedSugar * 10) / 10 + " g per 100 ml"
    let volume = parseFloat(document.getElementById("volume").value);

    if (Number.isNaN(volume)) {
        document.getElementById("out-total").textContent = "—";
        document.getElementById("teaspoon").textContent = "";
    } else {
        totalSugar = estimatedSugar * volume / 100;

        document.getElementById("out-total").textContent = totalSugar.toFixed(1) + " g";
        document.getElementById("teaspoon").textContent =
            "About " + Math.round(totalSugar / 4.16) + " teaspoons of sugar";
    }
    await suggestion(estimatedSugar)
    console.log('Suggestion generated')
    document.getElementById("prob1-class").innerHTML = top3[0].className
    document.getElementById("prob2-class").innerHTML = top3[1].className
    document.getElementById("prob3-class").innerHTML = top3[2].className
    document.getElementById("prob1-value").innerHTML = Math.round(top3[0].probability / (top3[0].probability + top3[1].probability + top3[2].probability)* 1000) / 10 + " %"
    document.getElementById("prob2-value").innerHTML = Math.round(top3[1].probability / (top3[0].probability + top3[1].probability + top3[2].probability) * 1000) / 10 + " %"
    document.getElementById("prob3-value").innerHTML = Math.round(top3[2].probability / (top3[0].probability + top3[1].probability + top3[2].probability)* 1000) / 10 + " %"
    document.getElementById("results").hidden = false
}

async function classifyType() {
    let classification
    const modelURL = ClassifyURL + "model.json";
    const metadataURL = ClassifyURL + "metadata.json";

    // Getting the model to predict
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();
    const prediction = await model.predict(preview);
    for (let i = 0; i < maxPredictions; i++) {
        classification += prediction[i].className + ": " + prediction[i].probability.toFixed(2)
    }
    console.log(classification)

    // Get the top 3 classes
    top3 = prediction.sort((a, b) => b.probability - a.probability).slice(0, 3);
    console.log(top3)
}

