import { useEffect } from "react";
import { CircleMarker, Polyline, Tooltip, useMap } from "react-leaflet";

function RouteLayer({ route }) {
    const map = useMap();

    // Zoom the map so the whole route is visible
    useEffect(() => {
        if (!route?.coordinates?.length) return;

        // Leave room for the destination panel: on the right for wide
        // screens, along the bottom (a bottom sheet) on phones
        const isPhone = window.innerWidth <= 600;
        const rightPadding = window.innerWidth > 850 ? 340 : 40;
        const bottomPadding = isPhone
            ? Math.round(map.getSize().y * 0.6)
            : 40;

        map.flyToBounds(route.coordinates, {
            paddingTopLeft: [40, 40],
            paddingBottomRight: [rightPadding, bottomPadding],
            duration: 1
        });
    }, [route, map]);

    if (!route) return null;

    return (
        <>
            {/* White outline so the route stands out on any map style */}
            <Polyline
                positions={route.coordinates}
                pathOptions={{ color: "#ffffff", weight: 9, opacity: 0.9 }}
            />
            <Polyline
                positions={route.coordinates}
                pathOptions={{ color: "#1a73e8", weight: 5, opacity: 1 }}
            />

            {/* Start point */}
            <CircleMarker
                center={route.start}
                radius={8}
                pathOptions={{
                    color: "#ffffff",
                    weight: 3,
                    fillColor: "#16a34a",
                    fillOpacity: 1
                }}
            >
                <Tooltip>{route.startLabel}</Tooltip>
            </CircleMarker>
        </>
    );
}

export default RouteLayer;
