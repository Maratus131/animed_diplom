function AppFooter() {
	return (
		<footer className="footer" id="contact">
			<div className="footer__top">
				<div className="footer__brand">
					<img src="/img/logo.png" alt="Animed" className="footer__logo" />
					<span className="footer__brand-text">Animed</span>
				</div>
				<a href="tel:+79001234567" className="footer__phone-badge" aria-label="Звонок в клинику">
					<img src="/img/phone.png" alt="" aria-hidden="true" />
					<span>+7 (900) 123 45-67</span>
				</a>
			</div>

			<div className="footer__bottom">
				<ul className="footer__socials" aria-label="Социальные сети">
					<li>
						<a href="#" className="footer__social-link" aria-label="Telegram">
							<img src="./public/img/tg.png" alt="Telegram" />
						</a>
					</li>
					<li>
						<a href="#" className="footer__social-link" aria-label="VK">
							<img src="./public/img/vk.png" alt="VK" />
						</a>
					</li>
					<li>
						<a href="#" className="footer__social-link" aria-label="YouTube">
							<img src="./public/img/yt.png" alt="YouTube" />
						</a>
					</li>
				</ul>
				<p className="footer__copyright">Animed © 2026 - забота о питомцах с любовью</p>
			</div>
		</footer>
	)
}

export default AppFooter
