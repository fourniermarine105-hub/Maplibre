const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

// Configuration de la carte
var map = new maplibregl.Map({
container: 'map',
style: '	https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json', // Fond de carte
customAttribution : '<a href="https://sites-formations.univ-rennes2.fr/mastersigat/target="_blank">Master SIGAT-Marine FOURNIER</a>',
center: [-1.68, 48.12], // lat/long
zoom: 12, // zoom
pitch: 0, // Inclinaison
bearing: 0, // Rotation
minZoom : 10});

// Boutons de navigation
var nav = new maplibregl.NavigationControl();
map.addControl(nav, 'top-left');

// Ajout Echelle cartographique
map.addControl(new maplibregl.ScaleControl({
maxWidth: 120,
unit: 'metric'}));

// Bouton de géolocalisation

map.addControl(new maplibregl.GeolocateControl
({positionOptions: {enableHighAccuracy: true},
trackUserLocation: true,
showUserHeading: true}));


//appel du flux OSM
map.on('load', function () {


//Ajout PLU remplissage 
  
map.addSource("PLUsource", {
type: "vector",
url: "pmtiles://https://raw.githubusercontent.com/fourniermarine105-hub/dataSIGAT/refs/heads/main/PLU.pmtiles"
});
map.addLayer({
id: "PLUfill",
type: "fill",
source: "PLUsource",
"source-layer": "PLU",
'layout':{'visibility':'none'},
paint: {'fill-color': ['match',['get', 'typezone'],
'U', 'Red',
'A','Yellow',
'N', 'Green',
'Ah','Orange',
'#ccc'],
         'fill-opacity': 0.35,
       'fill-outline-color':'white'}
});

//Ajout PLU ligne
  
map.addLayer ({
id : "PLUcontour",
type : "line",
source : "PLUsource", 
"source-layer" :"PLU",
'layout':{'visibility':'none'},
paint : {'line-color':'white',  
         "line-width" :{'stops': [[12, 0.1], [20, 5]]}}
 });    
  
   // Ajout lignes de metros
map.addSource('lignes', {
type: 'geojson',
data: 'https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/metro-du-reseau-star-traces-de-laxe-des-lignes/exports/geojson?lang=fr&timezone=Europe%2FBerlin'
});
map.addLayer({
'id': 'lignesmetros',
'type': 'line',
'source': 'lignes',
 'layout':{'visibility':'visible'},
'paint': {'line-width': 3.5,
          'line-color': ['match',['get', 'ligne'],
          'a', 'red',
          'b', 'green',
          '#357C94']}

});
  
  
  
  

  
  
  // AJOUT DU CADASTRE ETALAB

map.addSource('Cadastre', {
type: 'vector',
url: 'https://openmaptiles.geo.data.gouv.fr/data/cadastre.json' });

map.addLayer({

'id': 'Cadastre',
'type': 'line',
'source': 'Cadastre',
'source-layer': 'parcelles',
"filter": ['>=', 'contenance', 10000],
'layout': {'visibility': 'none'},
'paint': {'line-color': '#000000', 'line-width':0.5},
'minzoom':10, 'maxzoom':19 });
  
  
     // Ajout BDTOPO
  
map.addSource('BDTOPO', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/BDTOPO/metadata.json',
minzoom: 14,
maxzoom: 19
});
  
  
   //ajout zone de végétation 
  map.addLayer({
'id': 'vegetation',
'type': 'fill',
'source': 'BDTOPO',
'source-layer': 'zone_de_vegetation',
'paint': {'fill-color': '#6F965F',
'fill-opacity': 0.90}
});
  
  
  //ajout de bâtiments
map.addLayer({
'id': 'batiments',
'type': 'fill-extrusion',
'source': 'BDTOPO',
'source-layer': 'batiment',
 'layout':{'visibility':'none'},
 "filter": ['==', 'usage_1', 'Résidentiel'],
'paint': {'fill-extrusion-color': '#F5D99F',
'fill-extrusion-height':{'type': 'identity','property': 'hauteur'},
'fill-extrusion-opacity': 0.90,
'fill-extrusion-base': 0}
});
 


  //Ajout Admin express 
map.addSource('ADMIN_EXPRESS', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/ADMIN_EXPRESS/metadata.json',
minzoom: 1,
maxzoom: 19
});
    
  //ajout contour communes
  map.addLayer({
'id': 'Commune',
'type': 'line',
'source': 'ADMIN_EXPRESS',
'source-layer': 'commune',
'paint': {'line-color': '#000000','line-width':0.7}
});
  
  
 // ajout vls

  
  $.getJSON('https://data.explore.star.fr/api/explore/v2.1/catalog/datasets/vls-stations-etat-tr/records?limit=60',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
  nbvelos: element.nombreemplacementsdisponibles,
nbsocles: element.nombreemplacementsactuels}};
})
};
map.addLayer({ 'id': 'VLS',

'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'layout':{'visibility':'none'},
'paint': {'circle-color': 'pink',
          'circle-radius':3,
          'circle-stroke-color':'gray',
          'circle-stroke-width':1}

});
});
  
  
  

  
  
  
 //parc relais 
  
  $.getJSON('https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=20',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
capacity: element.jrdinfosoliste}};

})
};
map.addLayer({ 'id': 'Parcrelais',

'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'paint': {'circle-color': '#5A899E',
          'circle-radius':7,
          'circle-stroke-color':'black',
          'circle-stroke-width':2}
});
});
//fin du map on
});

//Interactivité HOVER
var popup = new maplibregl.Popup({
className: "Mypopup",
closeButton: false,
closeOnClick: false });
map.on('mousemove', function(e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['Parcrelais'] });
// Change the cursor style as a UI indicator.
map.getCanvas().style.cursor = (features.length) ? 'pointer' : '';
if (!features.length) {
popup.remove();
return; }
var feature = features[0];

popup
  .setLngLat(feature.geometry.coordinates)
  .setHTML(`
    <strong>${feature.properties.name}</strong><br>
    Place disponible : ${feature.properties.capacity}
  `)
  .addTo(map);
});



//Appel API Rennes Metropole                          
$.getJSON('https://data.explore.star.fr/api/explore/v2.1/catalog/datasets/vls-stations-etat-tr/records?limit=60',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
  nbvelos: element.nombreemplacementsdisponibles,
nbsocles: element.nombreemplacementsactuels}};

})
};
map.addLayer({ 'id': 'VLS',

'type':'circle',
'source': {'type': 'geojson',
           'layout':{'visibility':'none'},
'data': geojsonData4},
'paint': {'circle-color': '#996763',
          'circle-radius': 4,
         'circle-stroke-color': 'white',
         'circle-stroke-width': 2}
});
});  


//Interactivité CLICK
map.on('click', function (e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['VLS'] });
if (!features.length) {
return;
}
var feature = features[0];
var popup = new maplibregl.Popup({ offset: [0, -15] })
.setLngLat(feature.geometry.coordinates)
.setHTML('<h2>' + feature.properties.name + '</h2><h>'

+"Nombre vélos : " + feature.properties.nbvelos + '</br><p>'
+"Nombre emplacements : " + feature.properties.nbsocles + '</p>' )

.addTo(map);

});
map.on('mousemove', function (e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['VLS'] });
map.getCanvas().style.cursor = (features.length) ? 'pointer' : '';
});

//fonction switchlayer 
        switchlayer = function (lname) {
            if (document.getElementById(lname + "CB").checked) {
                map.setLayoutProperty(lname, 'visibility', 'visible');
            } else {
                map.setLayoutProperty(lname, 'visibility', 'none');
           }
        }