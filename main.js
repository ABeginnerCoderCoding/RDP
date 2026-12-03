const ClassifyURL = "https://teachablemachine.withgoogle.com/models/FCkrsWnn4/";
const submitButton = document.getElementById('submitButton');
document.getElementById("drink-form").addEventListener("submit", function (event) {
    event.preventDefault();
    determineSugar();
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
}

async function correctWater(brix) {
    //Apply correction for water-based drinks
    let corrected = Math.exp((brix + 9.2004) / 9.1451)
    return corrected
}

async function correctTea(brix) {
    //Apply correction for tea-based drinks
    let corrected = (brix - 0.2712) / 0.9906
    return corrected
}

async function correctElectrolyte(brix) {
    //Apply correction for electrolyte drinks
    let corrected = (brix - 0.159) / 0.99896
    return corrected
}

async function correctFruit(brix) {
    //Apply correction for fruit-based drinks
    let corrected = (brix - 3.225) / 0.8508
    console.log(corrected)
    return corrected
}

async function correctMilk(brix) {
    //Apply correction for milk-based drinks
    let corrected = (brix - 8.6421) / 0.5347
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

async function determineSugar() {
    estimatedSugar = 0;
    //Determine the sugar value
    if (document.getElementById("volume").value == "") {
        document.getElementById("out-volume").innerHTML = "-"
    }
    else {
        document.getElementById("out-volume").innerHTML = document.getElementById("volume").value + " ml"
    }
    document.getElementById("out-brix").innerHTML = document.getElementById("brix").value
    let brixReading = parseInt(document.getElementById("brix").value)
    await classifyType()
    // run classifyType(), returns the top 3 beverage catergories and their confidence level
    // If the drink type is that, apply corresponding corrective equation
    if (top3[0].className == "Water-based sweetened drinks") {
        estimatedSugar += top3[0].probability * await correctWater(brixReading)
    }
    else if (top3[0].className == "Tea-based sweetened drinks") {
        estimatedSugar += top3[0].probability * await correctTea(brixReading)
    }
    else if (top3[0].className == "Electrolyte drinks") {
        estimatedSugar += top3[0].probability * await correctElectrolyte(brixReading)
    }
    else if (top3[0].className == "Fruit-based drinks") {
        estimatedSugar += top3[0].probability * await correctFruit(brixReading)
        console.log(estimatedSugar)
    }
    else {
        estimatedSugar += top3[0].probability * await correctMilk(brixReading)
    }
    if (top3[1].className == "Water-based sweetened drinks") {
        estimatedSugar += top3[1].probability * await correctWater(brixReading)
    }
    else if (top3[1].className == "Tea-based sweetened drinks") {
        estimatedSugar += top3[1].probability * await correctTea(brixReading)
    }
    else if (top3[1].className == "Electrolyte drinks") {
        estimatedSugar += top3[1].probability * await correctElectrolyte(brixReading)
    }
    else if (top3[1].className == "Fruit-based drinks") {
        estimatedSugar += top3[1].probability * await correctFruit(brixReading)
    }
    else {
        estimatedSugar += top3[1].probability * await correctMilk(brixReading)
    }
    if (top3[2].className == "Water-based sweetened drinks") {
        estimatedSugar += top3[2].probability * await correctWater(brixReading)
    }
    else if (top3[2].className == "Tea-based sweetened drinks") {
        estimatedSugar += top3[2].probability * await correctTea(brixReading)
    }
    else if (top3[2].className == "Electrolyte drinks") {
        estimatedSugar += top3[2].probability * await correctElectrolyte(brixReading)
    }
    else if (top3[2].className == "Fruit-based drinks") {
        estimatedSugar += top3[2].probability * await correctFruit(brixReading)
    }
    else {
        estimatedSugar += top3[2].probability * await correctMilk(brixReading)
    }
    console.log(estimatedSugar)
    document.getElementById("out-grade").innerHTML = await determineBand(estimatedSugar)
    document.getElementById("out-sugar").innerHTML = Math.round(estimatedSugar * 10) / 10 + " g per 100 ml"
    let volume = parseFloat(document.getElementById("volume").value);

    if (Number.isNaN(volume)) {
        document.getElementById("out-total").textContent = "—";
    } else {
        let totalSugar = estimatedSugar * volume / 100;

        document.getElementById("out-total").textContent =
            totalSugar.toFixed(1) + " g";
    }
    document.getElementById("prob1-class").innerHTML = top3[0].className
    document.getElementById("prob2-class").innerHTML = top3[1].className
    document.getElementById("prob3-class").innerHTML = top3[2].className
    document.getElementById("prob1-value").innerHTML = Math.round(top3[0].probability * 1000) / 10 + " %"
    document.getElementById("prob2-value").innerHTML = Math.round(top3[1].probability * 1000) / 10 + " %"
    document.getElementById("prob3-value").innerHTML = Math.round(top3[2].probability * 1000) / 10 + " %"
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

