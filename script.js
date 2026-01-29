let questions = [];
let currentIndex = 0;
let score = 0;
let answered = false;

fetch("preguntas.json")
.then(res => res.json())
.then(data => {
    questions = data.questions;
    document.getElementById("caseStudy").innerText = data.caseStudy;
    loadQuestion();
});

function togglePanel(){
    document.getElementById("casePanel").classList.toggle("collapsed");
}

function loadQuestion(){

    if(currentIndex >= questions.length){
        finishQuiz();
        return;
    }

    answered = false;
    document.getElementById("feedback").innerHTML = "";
    document.getElementById("score").innerHTML = "";

    const q = questions[currentIndex];

    document.getElementById("questionText").innerText =
        `Pregunta ${currentIndex + 1}: ${q.question}`;

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";

    // ============================
    // RADIO (opción única)
    // ============================
    if(!q.type){

        for(let key in q.options){
            optionsDiv.innerHTML += `
            <div class="option">
                <input type="radio" name="answer" value="${key}">
                ${key}. ${q.options[key]}
            </div>`;
        }
    }

    // ============================
    // CHECKBOX (múltiple)
    // ============================
    if(q.type === "checkbox"){

        for(let key in q.options){
            optionsDiv.innerHTML += `
            <div class="option">
                <input type="checkbox" name="answer" value="${key}">
                ${key}. ${q.options[key]}
            </div>`;
        }
    }

    // ============================
    // DROPDOWN / HOTSPOT
    // ============================
    if(q.type === "dropdown"){

        q.items.forEach((item, index) => {

            let html = `
            <div class="option">
                <strong>${item.label}</strong><br>
                <select id="dropdown_${index}">
                    <option value="">-- Selecciona --</option>
            `;

            item.options.forEach(opt => {
                html += `<option value="${opt}">${opt}</option>`;
            });

            html += `
                </select>
            </div>
            `;

            optionsDiv.innerHTML += html;
        });
    }
}

// ===================================
// VALIDAR RESPUESTAS
// ===================================
function submitAnswer(){

    if(answered) return;

    const q = questions[currentIndex];
    const feedback = document.getElementById("feedback");

    // ---------- RADIO ----------
    if(!q.type){

        const radios = document.getElementsByName("answer");
        let selected = null;

        for(let r of radios){
            if(r.checked){
                selected = r.value;
                break;
            }
        }

        if(!selected){
            alert("Selecciona una respuesta");
            return;
        }

        if(selected === q.correct){
            score++;
            feedback.innerHTML = `✅ Correcto<br><strong>Por qué sí:</strong> ${q.explanation.yes}`;
        } else {
            feedback.innerHTML = `
            ❌ Incorrecto<br>
            <strong>Respuesta correcta:</strong> ${q.correct}<br><br>
            <strong>Por qué sí:</strong> ${q.explanation.yes}
            `;
        }
    }

    // ---------- CHECKBOX ----------
    if(q.type === "checkbox"){

        const checks = document.getElementsByName("answer");
        let selected = [];

        for(let c of checks){
            if(c.checked){
                selected.push(c.value);
            }
        }

        if(selected.length === 0){
            alert("Selecciona al menos una respuesta");
            return;
        }

        const user = selected.sort().join(",");
        const correct = q.correct.sort().join(",");

        if(user === correct){
            score++;
            feedback.innerHTML = `✅ Correcto<br><strong>Por qué sí:</strong> ${q.explanation.yes}`;
        } else {
            feedback.innerHTML = `
            ❌ Incorrecto<br>
            <strong>Respuestas correctas:</strong> ${q.correct.join(", ")}<br><br>
            <strong>Por qué sí:</strong> ${q.explanation.yes}
            `;
        }
    }

    // ---------- DROPDOWN ----------
    if(q.type === "dropdown"){

        let allCorrect = true;

        q.items.forEach((item, index) => {
            const selected = document.getElementById(`dropdown_${index}`).value;
            if(selected !== item.correct){
                allCorrect = false;
            }
        });

        if(allCorrect){
            score++;
            feedback.innerHTML = `✅ Correcto<br><strong>Por qué sí:</strong> ${q.explanation.yes}`;
        } else {
            feedback.innerHTML = `
            ❌ Incorrecto<br>
            <strong>Por qué sí:</strong> ${q.explanation.yes}
            `;
        }
    }

    answered = true;
}

// ===================================

function nextQuestion(){

    if(!answered){
        alert("Primero responde la pregunta");
        return;
    }

    currentIndex++;
    loadQuestion();
}

function finishQuiz(){

    document.getElementById("questionText").innerText = "Examen finalizado";
    document.getElementById("options").innerHTML = "";
    document.getElementById("feedback").innerHTML = "";

    const percent = Math.round((score / questions.length) * 100);

    document.getElementById("score").innerHTML = `
        Puntaje: ${score} de ${questions.length}<br>
        Calificación: ${percent}%
    `;
}

function restartQuiz(){
    currentIndex = 0;
    score = 0;
    document.getElementById("score").innerHTML = "";
    loadQuestion();
}
