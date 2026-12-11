document.addEventListener("DOMContentLoaded", () => {
    const line = document.querySelector(".hero-line");
    const heroButtons = document.querySelectorAll(".hero-btn");
    const heroButtonsContainer = document.querySelector(".hero-buttons");
    const defaultColor = "#512bd4";

    if (line && heroButtonsContainer) {
        heroButtons.forEach(button => {
            button.addEventListener("mouseenter", () => {
                const rect = button.getBoundingClientRect();
                const parent = button.parentElement.getBoundingClientRect();
                const x = rect.left - parent.left + rect.width / 2;

                line.style.width = `${rect.width + 30}px`;
                line.style.transform =
                    `translateX(${x - line.offsetWidth / 2}px)`;

                if (button.textContent.includes("GitHub"))
                    line.style.background = "#58a6ff";
                else if (button.textContent.includes("LinkedIn"))
                    line.style.background = "#22c55e";
                else
                    line.style.background = defaultColor;
            });
        });

        heroButtonsContainer.addEventListener("mouseleave", () => {
            line.style.transform = "translateX(0px)";
            line.style.width = "150px";
            line.style.background = defaultColor;
        });
    }

    // Tarjetas de proyectos

    document.querySelectorAll(".projects-container .project-card")
        .forEach(card => {

            const openBtn = card.querySelector(".project-details-btn");
            const closeBtn = card.querySelector(".project-close-btn");
            const summary = card.querySelector(".project-summary");
            const details = card.querySelector(".project-details");

            openBtn.addEventListener("click", () => {

                card.classList.add("active");

                summary.inert = true;
                details.inert = false;

                openBtn.setAttribute("aria-expanded", "true");

                closeBtn.focus();
            });

            closeBtn.addEventListener("click", () => {

                card.classList.remove("active");

                summary.inert = false;
                details.inert = true;

                openBtn.setAttribute("aria-expanded", "false");

                openBtn.focus();
            });
        });

    // FORMULARIO DE CONTACTO

    (function () {

        const form = document.getElementById("contact-form");

        if (!form) return;

        const submitBtn = document.getElementById("submit-btn");
        const formStatus = document.getElementById("form-status");
        const captchaStatus = document.getElementById("captcha-status");
        const emailInput = document.getElementById("Email");

        // VALIDACIÓN DE CORREO ELECTRÓNICO

        const emailRegex =
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        const emailError = document.createElement("p");

        emailError.className = "field-error";
        emailError.id = "email-error";
        emailError.setAttribute("aria-live", "polite");

        emailInput.insertAdjacentElement("afterend", emailError);

        emailInput.setAttribute("aria-describedby", "email-error");

        emailInput.addEventListener("blur", validateEmail);

        emailInput.addEventListener("input", () => {

            if (emailError.textContent) {
                validateEmail();
            }

        });

        function validateEmail() {

            const value = emailInput.value.trim();

            if (value === "") {

                emailError.textContent = "";
                emailInput.classList.remove("input-error");
                emailInput.removeAttribute("aria-invalid");

                return false;
            }

            if (!emailRegex.test(value)) {

                emailError.textContent =
                    "Ingresa un correo electrónico válido.";

                emailInput.classList.add("input-error");
                emailInput.setAttribute("aria-invalid", "true");

                return false;
            }

            emailError.textContent = "";
            emailInput.classList.remove("input-error");
            emailInput.removeAttribute("aria-invalid");

            return true;
        }

        // INICIALIZACIÓN DE EMAILJS

        if (typeof emailjs !== "undefined") {

            emailjs.init("qEvn2m6r8DFolCecT");

        } else {

            console.error("No se pudo cargar el SDK de EmailJS.");

        }

        // VALIDACIÓN DE GOOGLE RECAPTCHA

        function validateCaptcha() {

            captchaStatus.textContent = "";

            if (
                typeof grecaptcha === "undefined" ||
                typeof grecaptcha.getResponse !== "function"
            ) {

                captchaStatus.textContent =
                    "No se pudo cargar la verificación de seguridad.";

                captchaStatus.style.color = "#ef4444";

                return false;
            }

            let captchaResponse;

            try {

                captchaResponse = grecaptcha.getResponse();

            } catch (error) {

                captchaStatus.textContent =
                    "La verificación aún no está disponible. Intenta nuevamente.";

                captchaStatus.style.color = "#ef4444";

                return false;
            }

            if (!captchaResponse) {

                captchaStatus.textContent =
                    "Completa la verificación antes de enviar.";

                captchaStatus.style.color = "#ef4444";

                return false;
            }

            return true;
        }

        // ENVÍO DEL FORMULARIO

        form.addEventListener("submit", async (e) => {

            e.preventDefault();

            if (submitBtn.disabled) return;

            formStatus.textContent = "";
            captchaStatus.textContent = "";

            // Validar correo electrónico

            if (!validateEmail()) {

                emailInput.focus();

                return;
            }

            // Validar reCAPTCHA

            if (!validateCaptcha()) return;

            // Comprobar disponibilidad de EmailJS

            if (typeof emailjs === "undefined") {

                formStatus.textContent =
                    "El servicio de envío no está disponible.";

                formStatus.style.color = "#ef4444";

                return;
            }

            // Bloquear botón durante el envío

            submitBtn.disabled = true;
            submitBtn.textContent = "Enviando...";

            try {

                await emailjs.sendForm(
                    "service_d7tno0c",
                    "template_g7nvmqq",
                    form
                );

                formStatus.textContent =
                    "¡Mensaje enviado correctamente! Te responderé pronto.";

                formStatus.style.color = "#22c55e";

                // Ocultar mensaje después de 10 segundos
                setTimeout(() => {
                    formStatus.textContent = "";
                }, 10000);

                form.reset();

                emailError.textContent = "";

                emailInput.classList.remove("input-error");
                emailInput.removeAttribute("aria-invalid");

            } catch (error) {

                formStatus.textContent =
                    "Ocurrió un error al enviar el mensaje. " +
                    "Intenta nuevamente o contáctame directamente por correo.";

                formStatus.style.color = "#ef4444";

                console.error("EmailJS error:", error);

            } finally {

                submitBtn.disabled = false;
                submitBtn.textContent = "Enviar mensaje";

                // Solicitar una nueva verificación

                try {

                    grecaptcha.reset();

                } catch (error) {

                    console.error("Error al reiniciar reCAPTCHA:", error);

                }

            }

        });

    })();
});