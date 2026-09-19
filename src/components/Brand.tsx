import logo from '../assets/ProjectFlow_icon.png';

export function Brand({
	manager = false,
	compact = false,
}: {
	manager?: boolean;
	compact?: boolean;
}) {
	return (
		<div
			className={`brand${compact ? ' brand-compact' : ''}${manager ? ' manager-brand' : ''}`}
		>
			<img className="brand-image" src={logo} alt="ProjectFlow" />
			<span className="brand-name">
				<span>Project</span><b>Flow</b>
			</span>
			{manager && <small>MANAGER PORTAL</small>}
		</div>
	);
}
