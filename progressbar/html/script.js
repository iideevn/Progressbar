document.addEventListener("DOMContentLoaded", function () {
    const ProgressBar = {
        progressLabel: null,
        progressIcon: null,
        progressBar: null,
        progressContainer: null,
        progressPercentage: null,
        animationFrameRequest: null,
        cancelTimer: null,

        init: function () {
            this.progressLabel      = document.getElementById("progress-label");
            this.progressIcon       = document.getElementById("progress-icon");
            this.progressBar        = document.getElementById("progress-bar");
            this.progressContainer  = document.querySelector(".progress-container");
            this.progressPercentage = document.getElementById("progress-percentage");

            window.addEventListener("message", (event) => {
                const data = event.data || {};
                if (data.action === "progress") {
                    this.startProgress(data);
                } else if (data.action === "cancel") {
                    this.cancel();
                }
            });
        },

        startProgress: function (data) {
            // إلغاء أي أنيميشن قديم
            if (this.animationFrameRequest) {
                cancelAnimationFrame(this.animationFrameRequest);
                this.animationFrameRequest = null;
            }
            clearTimeout(this.cancelTimer);

            // reset
            this.progressBar.style.width = "0%";
            if (this.progressPercentage) {
                this.progressPercentage.textContent = "0%";
            }

            // إظهار الكارد
            this.progressContainer.style.display = "block";
            this.progressContainer.style.opacity = "1";
            this.progressContainer.style.transition = "opacity 0.15s ease-in";

            // النص
            this.progressLabel.textContent = data.label || "Processing...";

            // أيقونة أو لودر
            if (!data.Icon || data.Icon === "") {
                this.progressIcon.innerHTML = '<div class="progress-loader"></div>';
            } else {
                this.progressIcon.innerHTML = '<i class="' + data.Icon + '"></i>';
            }

            const duration  = parseInt(data.duration, 10) || 0;
            const startTime = Date.now();

            const animate = () => {
                const elapsed    = Date.now() - startTime;
                let progress     = duration > 0 ? elapsed / duration : 1;
                if (progress > 1) progress = 1;
                const percentage = Math.round(progress * 100);

                this.progressBar.style.width = percentage + "%";
                if (this.progressPercentage) {
                    this.progressPercentage.textContent = percentage + "%";
                }

                if (progress < 1) {
                    this.animationFrameRequest = requestAnimationFrame(animate);
                } else {
                    this.onComplete();
                }
            };

            this.animationFrameRequest = requestAnimationFrame(animate);
        },

        cancel: function () {
            if (this.animationFrameRequest) {
                cancelAnimationFrame(this.animationFrameRequest);
                this.animationFrameRequest = null;
            }

            this.progressLabel.textContent = "Cancelled";
            this.progressBar.style.width   = "100%";

            this.progressContainer.style.transition = "opacity 0.15s ease-out";
            this.progressContainer.style.opacity = "0";

            this.cancelTimer = setTimeout(() => {
                this.progressContainer.style.display = "none";
                this.progressBar.style.width = "0%";
            }, 150);
        },

        onComplete: function () {
            this.progressContainer.style.transition = "opacity 0.15s ease-out";
            this.progressContainer.style.opacity = "0";

            // نبلغ لوا إن البروسيس خلص
            this.postAction("FinishAction");

            setTimeout(() => {
                this.progressContainer.style.display = "none";
                this.progressBar.style.width = "0%";
            }, 150);
        },

        postAction: function (action) {
            fetch(`https://progressbar/${action}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({}),
            }).catch(() => {});
        },
    };

    ProgressBar.init();
});
