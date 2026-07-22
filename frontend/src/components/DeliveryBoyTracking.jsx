import React from 'react'
import scooter from "../assets/scooter.png"
import home from "../assets/home.png"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet'

const deliveryBoyIcon = new L.Icon({
    iconUrl: scooter,
    iconSize: [40, 40],
    iconAnchor: [20, 40]
})

const customerIcon = new L.Icon({
    iconUrl: home,
    iconSize: [40, 40],
    iconAnchor: [20, 40]
})

function DeliveryBoyTracking({ data }) {

    const deliveryBoyLat = data.deliveryBoyLocation.lat
    const deliveryBoylon = data.deliveryBoyLocation.lon
    const customerLat = data.customerLocation.lat
    const customerlon = data.customerLocation.lon

    const path = [
        [deliveryBoyLat, deliveryBoylon],
        [customerLat, customerlon]
    ]

    const center = [deliveryBoyLat, deliveryBoylon]

    return (
        // UI Border aur Shadow ko Premium kiya hai naye theme ke hisab se
        <div className='w-full h-[400px] mt-3 rounded-2xl overflow-hidden shadow-sm border border-slate-100 relative z-10'>
            <MapContainer
                className={"w-full h-full"}
                center={center}
                zoom={16}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Rider Marker */}
                <Marker position={[deliveryBoyLat, deliveryBoylon]} icon={deliveryBoyIcon}>
                    <Popup>
                        <div className="font-bold text-slate-800">Delivery Partner</div>
                    </Popup>
                </Marker>
                
                {/* Customer Marker (Popup Text Corrected) */}
                <Marker position={[customerLat, customerlon]} icon={customerIcon}>
                    <Popup>
                        <div className="font-bold text-amber-500">Customer Location</div>
                    </Popup>
                </Marker>

                {/* Path line changed to Yellow/Amber theme (#f59e0b) */}
                <Polyline positions={path} color='#f59e0b' weight={5} opacity={0.8} dashArray="5, 10" />

            </MapContainer>
        </div>
    )
}

export default DeliveryBoyTracking