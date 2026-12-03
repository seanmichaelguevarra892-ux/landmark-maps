import { useEffect } from "react";

const TIPS = [
    {
        icon: "🔍",
        title: "Search",
        text: "Find destinations or barangays, or search the map for any place."
    },
    {
        icon: "▦",
        title: "Explore barangays",
        text: "Tap a barangay on the map or in the list to see what is there."
    },
    {
        icon: "🧭",
        title: "Get directions",
        text: "Open a destination to route by car, on foot or by bike."
    },
    {
        icon: "♥",
        title: "Save favorites",
        text: "Tap Add to Favorites. It is saved on this device, no account needed."
    }
];

function GuestWelcome({ onClose, onClearData }) {
    // Close with the Escape key
    useEffect(() => {
        const handleKey = (event) => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

    const handleClear = () => {
        const confirmed = window.confirm(
            "Remove your favorite places and recently viewed places from this device?"
        );

        if (confirmed) onClearData();
    };

    return (
        <div className="guest-overlay" onClick={onClose}>
            <div
                className="guest-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="guest-title"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    className="guest-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ×
                </button>

                <span className="guest-badge">👤 Guest mode</span>

                <h2 id="guest-title">Welcome to Landmark Maps</h2>

                <p className="guest-intro">
                    Explore San Vicente, Camarines Norte. There is nothing to
                    sign up for. Everything works without an account.
                </p>

                <ul className="guest-tips">
                    {TIPS.map((tip) => (
                        <li key={tip.title}>
                            <span className="guest-tip-icon">{tip.icon}</span>
                            <span>
                                <strong>{tip.title}</strong>
                                <small>{tip.text}</small>
                            </span>
                        </li>
                    ))}
                </ul>

                <p className="guest-privacy">
                    Your favorites and recently viewed places stay on this
                    device and browser only. Nothing is sent to us.
                </p>

                <div className="guest-actions">
                    <button
                        className="guest-primary"
                        onClick={onClose}
                        autoFocus
                    >
                        Start exploring
                    </button>

                    <button className="guest-link" onClick={handleClear}>
                        Clear my saved places
                    </button>
                </div>
            </div>
        </div>
    );
}

export default GuestWelcome;
