import { useEffect, useRef } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import {
    cleanName,
    normalizeName,
    getFeatureName
} from "../utils/barangayNames";

const getStyle = (isSelected, isDark) => ({
    color: isSelected ? "#f59e0b" : isDark ? "#93c5fd" : "#1a73e8",
    weight: isSelected ? 4 : 2,
    opacity: 0.95,
    fillColor: isSelected ? "#f59e0b" : "#1a73e8",
    fillOpacity: isSelected ? 0.22 : 0.06
});

function BarangayLayer({
    data,
    selectedBarangay,
    counts,
    isDarkMap,
    onSelectBarangay
}) {
    const map = useMap();
    const layerRef = useRef(null);
    const previousKeyRef = useRef("");

    const selectedKey =
        selectedBarangay === "All" ? "" : normalizeName(selectedBarangay);

    // Keep the latest values available to the Leaflet event handlers
    const stateRef = useRef({});

    useEffect(() => {
        stateRef.current = { selectedKey, isDarkMap, counts, onSelectBarangay };
    });

    // Restyle polygons and zoom when the selected barangay changes
    useEffect(() => {
        const group = layerRef.current;
        if (!group) return;

        let selectedLayer = null;

        group.eachLayer((layer) => {
            const key = normalizeName(getFeatureName(layer.feature));
            const isSelected = key === selectedKey;
            layer.setStyle(getStyle(isSelected, isDarkMap));
            if (isSelected) selectedLayer = layer;
        });

        if (selectedLayer) {
            map.flyToBounds(selectedLayer.getBounds(), {
                padding: [40, 40],
                maxZoom: 15,
                duration: 1
            });
        } else if (previousKeyRef.current && group.getBounds().isValid()) {
            // Returned to "All Barangays"
            map.flyToBounds(group.getBounds(), {
                padding: [30, 30],
                duration: 1
            });
        }

        previousKeyRef.current = selectedKey;
    }, [selectedKey, isDarkMap, data, map]);

    const onEachFeature = (feature, layer) => {
        const name = cleanName(getFeatureName(feature));
        const key = normalizeName(name);

        const tooltipText = () => {
            const total = stateRef.current.counts?.[key];
            return total === undefined
                ? name
                : `${name} · ${total} destination${total === 1 ? "" : "s"}`;
        };

        layer.bindTooltip(tooltipText, { sticky: true });

        layer.on({
            mouseover: (e) =>
                e.target.setStyle({
                    weight: 3,
                    fillOpacity: 0.18
                }),
            mouseout: (e) =>
                e.target.setStyle(
                    getStyle(
                        key === stateRef.current.selectedKey,
                        stateRef.current.isDarkMap
                    )
                ),
            click: () => stateRef.current.onSelectBarangay(name)
        });
    };

    if (!data) return null;

    return (
        <GeoJSON
            ref={layerRef}
            data={data}
            style={(feature) =>
                getStyle(
                    normalizeName(getFeatureName(feature)) === selectedKey,
                    isDarkMap
                )
            }
            onEachFeature={onEachFeature}
        />
    );
}

export default BarangayLayer;
