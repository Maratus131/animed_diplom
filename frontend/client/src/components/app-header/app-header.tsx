function AppHeader() {
	return (
		<header className="header" id="about">
			<div className="header__brand">
				<img src="/img/logo.png" alt="������� Animed" className="header__logo" />
				<span className="header__title">Animed</span>
			</div>

			<div className="header__right">
				<nav className="header__nav" aria-label="�������� ���������">
					<ul className="header__nav-list">
						<li>
							<a href="#about" className="header__nav-link">
								О клинике
							</a>
						</li>
						<li>
							<a href="#services" className="header__nav-link">
								Услуги
							</a>
						</li>
					</ul>
				</nav>

				<div className="header__actions">
					<a href="#contact" className="header__primary-button">
						Записаться на прием
					</a>
					<a href="tel:+79001234567" className="header__phone" aria-label="��������� � �������">
						<img src="/img/phone.png" alt="" aria-hidden="true" />
						<span>+7 (900) 123 45-67</span>
					</a>
				</div>
			</div>
		</header>
	)
}

export default AppHeader
