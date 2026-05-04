import "./app-footer.css"

function AppFooter() {
	return (
		<footer className="footer" id="contact">
			<div className="footer__top">
				<div className="footer__brand">
					<img src="/img/logo.svg" alt="Animed" className="footer__logo" />
					<span className="footer__brand-text">Animed</span>
				</div>
				<a href="tel:+79001234567" className="footer__phone-badge" aria-label="Звонок в клинику">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
						code-path="src/components/layout/Header.tsx:81:17"
					>
						<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
					</svg>
					<span>+7 (900) 123 45-67</span>
				</a>
			</div>

			<div className="footer__bottom">
				<ul className="footer__socials" aria-label="Социальные сети">
					<li>
						<a href="#" className="footer__social-link" aria-label="Telegram">
							<img src="../public/img/tg.png" alt="Telegram" />
						</a>
					</li>
					<li>
						<a href="#" className="footer__social-link" aria-label="VK">
							<img src="../public/img/vk.png" alt="VK" />
						</a>
					</li>
					<li>
						<a href="#" className="footer__social-link" aria-label="YouTube">
							<img src="../public/img/yt.png" alt="YouTube" />
						</a>
					</li>
				</ul>
				<p className="footer__copyright">Animed © 2026 - забота о питомцах с любовью</p>
			</div>
		</footer>
	)
}

export default AppFooter

