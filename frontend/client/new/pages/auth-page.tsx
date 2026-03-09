function AuthPageMock() {
	return (
		<section className="mock-page" id="auth" aria-labelledby="auth-title">
			<div className="mock-page__head">
				<p className="mock-page__kicker">01</p>
				<h2 className="mock-page__title" id="auth-title">
					Registration and Sign In
				</h2>
			</div>

			<div className="split-grid">
				<article className="panel">
					<h3 className="panel__title">Create account</h3>
					<form className="form-grid" action="#" method="post">
						<label className="field">
							<span>Full name</span>
							<input type="text" placeholder="Anna Smirnova" />
						</label>
						<label className="field">
							<span>Email</span>
							<input type="email" placeholder="anna@mail.com" />
						</label>
						<label className="field">
							<span>Password</span>
							<input type="password" placeholder="********" />
						</label>
						<button type="button" className="btn btn--primary">Sign up</button>
					</form>
				</article>

				<article className="panel panel--soft">
					<h3 className="panel__title">Sign in</h3>
					<form className="form-grid" action="#" method="post">
						<label className="field">
							<span>Email</span>
							<input type="email" placeholder="anna@mail.com" />
						</label>
						<label className="field">
							<span>Password</span>
							<input type="password" placeholder="********" />
						</label>
						<button type="button" className="btn btn--secondary">Sign in</button>
					</form>
					<p className="panel__hint">Available roles: client, doctor, administrator.</p>
				</article>
			</div>
		</section>
	)
}

export { AuthPageMock }
