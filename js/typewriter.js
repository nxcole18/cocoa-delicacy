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
let narrativeText = "With so many chocolates in the world, how would one determine which one to buy?"; // TODO: Change!

typeWriter(landingText, "landing-output");

// TODO: figure out how to tie this into when we scroll into narrative page
typeWriter(narrativeText, "narrative-output");