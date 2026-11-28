const btnIluminacao = document.getElementById('btn-iluminacao');
const btnAr = document.getElementById('btn-ar');
const btnTv = document.getElementById('btn-tv');
const btnLed = document.getElementById('btn-led');
const btnConversar = document.getElementById('btn-conversar');
const statusSistema = document.getElementById('status-sistema');
const modeloAlfred = document.getElementById('modelo-alfred');
const elementoRelogio = document.getElementById('relogio');
const elementoData = document.getElementById('data');
const avatarPanel = document.getElementById('avatar-painel');

const btnCortina = document.getElementById('btn-cortina');
const btnCamera = document.getElementById('btn-camera');
const btnPortao = document.getElementById('btn-portao');
const btnMusica = document.getElementById('btn-musica');
const btnVentilador = document.getElementById('btn-ventilador');

// ⚠️ SUA CHAVE DE API DO GEMINI (cole entre as aspas) ⚠️
const chaveAPI = "";

// ==========================================
// AVISO DE ERRO NO MODELO 3D
// ==========================================
if (modeloAlfred) {
    modeloAlfred.addEventListener('error', function(event) {
        console.error('Erro ao carregar o modelo 3D:', event);
        // Cria um aviso visual dentro da tela do avatar
        avatarPanel.innerHTML = `<div style="color: #ff3333; text-align: center; padding: 20px;">
            <i class="fa-solid fa-triangle-exclamation" style="font-size: 30px; margin-bottom: 10px;"></i><br>
            <b>Erro no Modelo 3D</b><br>
            <span style="font-size: 12px; color: #e8e5df;">O arquivo AlfredMordomo.glb não pôde ser carregado. Verifique se o nome está correto e se o arquivo não é muito grande.</span>
        </div>`;
    });
}

// ==========================================
// RELÓGIO E DATA
// ==========================================
function atualizarRelogio() {
    const agora = new Date();
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    const segundos = String(agora.getSeconds()).padStart(2, '0');
    elementoRelogio.textContent = `● ${horas}:${minutos}:${segundos}`;

    const dia = String(agora.getDate()).padStart(2, '0');
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const ano = agora.getFullYear();
    elementoData.textContent = `● ${dia}/${mes}/${ano}`;
}
atualizarRelogio();
setInterval(atualizarRelogio, 1000);

// ==========================================
// VOZ
// ==========================================
function obterVozNatural() {
    const vozes = window.speechSynthesis.getVoices();
    let voz = vozes.find(v => v.name.includes('Antonio') || v.name.includes('Antônio'));
    if (!voz) voz = vozes.find(v => v.name.includes('masculin') || v.name.includes('male'));
    if (!voz) voz = vozes.find(v => v.lang === 'pt-BR');
    if (!voz) voz = vozes[0];
    return voz;
}

function falar(texto, callback) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        if (avatarPanel) {
            avatarPanel.classList.add('falando');
            avatarPanel.classList.remove('ouvindo');
        }

        const mensagem = new SpeechSynthesisUtterance(texto);
        mensagem.lang = 'pt-BR';
        mensagem.rate = 0.9;  
        mensagem.pitch = 0.85; 
        
        const voz = obterVozNatural();
        if (voz) mensagem.voice = voz;

        mensagem.onend = function() {
            if (avatarPanel) avatarPanel.classList.remove('falando');
            if (callback) callback(); 
        };
        window.speechSynthesis.speak(mensagem);
    }
}

// ==========================================
// BOTÕES E COMANDOS
// ==========================================
function alternarDispositivo(botao, nomeDoAparelho, fraseLigado, fraseDesligado, forcarDesligar = false) {
    const estaLigado = botao.classList.contains('ligado');

    if (forcarDesligar && !estaLigado) {
        falar(`O ${nomeDoAparelho} já está desligado senhor.`);
        return;
    }

    if (!forcarDesligar) {
        botao.classList.toggle('ligado');
        if (botao.classList.contains('ligado')) {
            statusSistema.innerHTML = `● ${nomeDoAparelho} LIGADO(A)`;
            statusSistema.style.color = "#d4af37";
            falar(fraseLigado);
        } else {
            statusSistema.innerHTML = "● SISTEMA ONLINE";
            statusSistema.style.color = "#91a9bd";
            falar(fraseDesligado);
        }
    } else {
        botao.classList.remove('ligado');
        statusSistema.innerHTML = "● SISTEMA ONLINE";
        statusSistema.style.color = "#91a9bd";
        falar(fraseDesligado);
    }
}

btnIluminacao.addEventListener('click', () => alternarDispositivo(btnIluminacao, "Iluminação", "As luzes foram acesas senhor.", "As luzes foram apagadas senhor."));
btnAr.addEventListener('click', () => alternarDispositivo(btnAr, "Ar-condicionado", "O ar-condicionado está ligado senhor.", "O ar-condicionado foi desligado senhor."));
btnTv.addEventListener('click', () => alternarDispositivo(btnTv, "Televisão", "A televisão está à sua disposição senhor.", "A televisão foi desligada senhor."));
btnLed.addEventListener('click', () => alternarDispositivo(btnLed, "LED Ambiente", "O LED ambiente foi ativado senhor.", "O LED ambiente foi desativado senhor."));
btnCortina.addEventListener('click', () => alternarDispositivo(btnCortina, "Cortinas", "As cortinas foram abertas senhor.", "As cortinas foram fechadas senhor."));
btnCamera.addEventListener('click', () => alternarDispositivo(btnCamera, "Câmeras", "As câmeras foram ativadas senhor.", "As câmeras foram desativadas senhor."));
btnPortao.addEventListener('click', () => alternarDispositivo(btnPortao, "Portão", "O portão foi aberto senhor.", "O portão foi fechado senhor."));
btnMusica.addEventListener('click', () => alternarDispositivo(btnMusica, "Música", "A música foi iniciada senhor.", "A música foi pausada senhor."));
btnVentilador.addEventListener('click', () => alternarDispositivo(btnVentilador, "Ventilador", "O ventilador está ligado senhor.", "O ventilador foi desligado senhor."));

// ==========================================
// RECONHECIMENTO DE VOZ
// ==========================================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let reconhecimento;
let escutaAtiva = false; 

if (SpeechRecognition) {
    reconhecimento = new SpeechRecognition();
    reconhecimento.lang = 'pt-BR';
    reconhecimento.continuous = true; 
    reconhecimento.interimResults = false;

    reconhecimento.onstart = function() {
        escutaAtiva = true;
        btnConversar.style.backgroundColor = "#8b0000"; 
        btnConversar.innerHTML = '<i class="fa-solid fa-microphone-slash"></i> Escuta Ativa (Clique p/ Parar)';
        statusSistema.innerHTML = "● OUVINDO EM SEGUNDO PLANO...";
        statusSistema.style.color = "#d4af37";
        if (avatarPanel) avatarPanel.classList.add('ouvindo');
    };

    reconhecimento.onend = function() {
        if (escutaAtiva) {
            reconhecimento.start(); 
        } else {
            btnConversar.style.backgroundColor = ""; 
            btnConversar.innerHTML = '<i class="fa-solid fa-microphone"></i> Ativar Escuta Contínua';
            statusSistema.innerHTML = "● SISTEMA ONLINE";
            statusSistema.style.color = "#91a9bd";
            if (avatarPanel) avatarPanel.classList.remove('ouvindo');
        }
    };

    reconhecimento.onresult = function(evento) {
        const textoFalado = evento.results[evento.results.length - 1][0].transcript.toLowerCase().trim();
        console.log("Microfone ouviu: " + textoFalado);

        const querApagar = textoFalado.includes('desligar') || textoFalado.includes('apagar') || textoFalado.includes('desliga') || textoFalado.includes('apaga');

        if (textoFalado.includes('luz') || textoFalado.includes('iluminação')) {
            alternarDispositivo(btnIluminacao, "Iluminação", "As luzes foram acesas senhor.", "As luzes foram apagadas senhor.", querApagar);
        } 
        else if (textoFalado.includes('ar condicionado')) {
            alternarDispositivo(btnAr, "Ar-condicionado", "O ar-condicionado está ligado senhor.", "O ar-condicionado foi desligado senhor.", querApagar);
        }
        else if (textoFalado.includes('televisão') || textoFalado.includes('tv')) {
            alternarDispositivo(btnTv, "Televisão", "A televisão está à sua disposição senhor.", "A televisão foi desligada senhor.", querApagar);
        }
        else if (textoFalado.includes('led')) {
            alternarDispositivo(btnLed, "LED Ambiente", "O LED ambiente foi ativado senhor.", "O LED ambiente foi desativado senhor.", querApagar);
        }
        else if (textoFalado.includes('cortina')) {
            alternarDispositivo(btnCortina, "Cortinas", "As cortinas foram abertas senhor.", "As cortinas foram fechadas senhor.", querApagar);
        }
        else if (textoFalado.includes('câmera')) {
            alternarDispositivo(btnCamera, "Câmeras", "As câmeras foram ativadas senhor.", "As câmeras foram desativadas senhor.", querApagar);
        }
        else if (textoFalado.includes('portão')) {
            alternarDispositivo(btnPortao, "Portão", "O portão foi aberto senhor.", "O portão foi fechado senhor.", querApagar);
        }
        else if (textoFalado.includes('música')) {
            alternarDispositivo(btnMusica, "Música", "A música foi iniciada senhor.", "A música foi pausada senhor.", querApagar);
        }
        else if (textoFalado.includes('ventilador')) {
            alternarDispositivo(btnVentilador, "Ventilador", "O ventilador está ligado senhor.", "O ventilador foi desligado senhor.", querApagar);
        }
        else if (textoFalado.includes('desligar tudo') || textoFalado.includes('desliga tudo')) {
            [btnIluminacao, btnAr, btnTv, btnLed, btnCortina, btnCamera, btnPortao, btnMusica, btnVentilador].forEach(b => {
                if (b.classList.contains('ligado')) b.click();
            });
            falar("Todos os sistemas foram desligados senhor.");
        }
        else if (textoFalado.includes('que horas')) {
            const agora = new Date();
            falar(`Agora são ${agora.getHours()} horas e ${agora.getMinutes()} minutos senhor.`);
        }
        else if (textoFalado.includes('que dia')) {
            const agora = new Date();
            falar(`Hoje é dia ${agora.getDate()} do mês ${agora.getMonth() + 1} do ano de ${agora.getFullYear()} senhor.`);
        }
        else {
            if (textoFalado.length > 3) {
                document.getElementById('input-pergunta').value = textoFalado;
                document.getElementById('btn-enviar-ia').click();
            }
        }
    };

    reconhecimento.onerror = function(evento) {
        console.error("Erro no microfone:", evento.error);
    };

    btnConversar.addEventListener('click', function() {
        if (escutaAtiva) {
            escutaAtiva = false;
            reconhecimento.stop(); 
        } else {
            falar("Modo de escuta ativado. Pode falar senhor.", () => {
                reconhecimento.start();
            });
        }
    });

} else {
    btnConversar.addEventListener('click', function() {
        alert("Seu navegador não suporta reconhecimento de voz. Use o Chrome ou Edge.");
    });
}

// ==========================================
// INTEGRAÇÃO COM A INTELIGÊNCIA ARTIFICIAL (GEMINI)
// ==========================================
const inputPergunta = document.getElementById('input-pergunta');
const btnEnviarIA = document.getElementById('btn-enviar-ia');
const respostaIA = document.getElementById('resposta-ia');

async function perguntarParaIA(pergunta) {
    if (!pergunta) return;
    
    respostaIA.innerText = "Alfred está pensando...";
    respostaIA.style.color = "#91a9bd";

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); 

    try {
        const resposta = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': chaveAPI
            },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: pergunta }] }],
                systemInstruction: { 
                    parts: [{ text: "Você é o Alfred, um mordomo britânico elegante, culto e leal. Responda sempre em português do Brasil, de forma educada, formal e concisa (máximo 2 frases). Trate o usuário como 'senhor'." }] 
                }
            }),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        const dados = await resposta.json();
        
        if (dados.error) {
            throw new Error(dados.error.message);
        }

        const textoResposta = dados.candidates[0].content.parts[0].text;
        
        respostaIA.innerText = textoResposta;
        respostaIA.style.color = "#d4af37";
        
        falar(textoResposta);

    } catch (erro) {
        clearTimeout(timeoutId);
        console.error("Erro na IA:", erro);
        
        const respostas = [
            "Perdoe-me senhor, mas meus circuitos de processamento estão um pouco lentos hoje.",
            "Receio que não posso responder a isso no momento, senhor. Meus servidores estão ocupados.",
            "Desculpe-me senhor, mas essa informação não está disponível nos meus arquivos."
        ];
        const respostaFake = respostas[Math.floor(Math.random() * respostas.length)];
        
        respostaIA.innerText = respostaFake;
        respostaIA.style.color = "red";
        falar(respostaFake);
    }
}

btnEnviarIA.addEventListener('click', function() {
    const pergunta = inputPergunta.value;
    if (pergunta.trim() === "") {
        falar("Por favor senhor, digite uma pergunta.");
        return;
    }
    perguntarParaIA(pergunta);
    inputPergunta.value = ""; 
});

inputPergunta.addEventListener('keypress', function(evento) {
    if (evento.key === 'Enter') btnEnviarIA.click();
});

// ==========================================
// BOTÃO DE TELA CHEIA
// ==========================================
const btnTelaCheia = document.getElementById('btn-tela-cheia');

btnTelaCheia.addEventListener('click', function() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Erro ao tentar tela cheia: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
});
