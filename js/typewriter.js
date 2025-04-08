// References function from https://www.geeksforgeeks.org/typewriter-effect-in-js/
function typeWriter(text, output) {
    let index = 0;
    let interval = setInterval(function () {
        if (index < text.length) {
            document.getElementById(output).innerHTML += text.charAt(index);
            index++;
        } else {
            clearInterval(interval);
        }
    }, 70); // Time interval 
}

let landingText = "A data visualization that explores the creation of the familiar and well-loved delicacy, chocolate.";

typeWriter(landingText, "landing-output");