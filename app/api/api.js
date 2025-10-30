const API_KEY = 'kqRYEikcuCyJic93sctEDG6tbUOlKv6rx66UGABAoSYp6aTPlP'
// Corrected BASE_URL to include the /identification endpoint
const IDENTIFY_URL = 'https://plant.id/api/v3/identification';

/**
 * Identifies a plant using an array of hosted image URLs and optional geolocation.
 *
 * @param {string[]} imageUrls Array of public image URLs.
 * @param {object} [location] Optional object containing observation location.
 * @param {number} [location.latitude] The latitude of the observation.
 * @param {number} [location.longitude] The longitude of the observation.
 * @returns {Promise<object>} The raw response data from the Plant.id API.
 */
export async function identifyPlantMulti(imageUrls, location) {
    // SECURITY NOTE: In a production React Native app, the API_KEY should be
    // stored securely (e.g., using environment variables or a dedicated backend proxy)
    // not hardcoded in the client-side app.
    console.log("Sending to PlantID multi-image endpoint:", imageUrls);

    const bodyData = {
        // Plant.id v3 API uses 'images' for both hosted URLs and base64 strings
        images: imageUrls,
        similar_images: true,
        classification_level: "all",
        // organs: ["leaf", "flower", "fruit", "bark", "habit"], // optional: specify what is visible
    };

    if (location && typeof location.latitude === 'number' && typeof location.longitude === 'number') {
        bodyData.latitude = location.latitude;
        bodyData.longitude = location.longitude;
    }

    const response = await fetch(IDENTIFY_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            // Pass the API key in the header as specified by Plant.id
            "Api-Key": API_KEY,
        },
        body: JSON.stringify(bodyData),
    });

    if (!response.ok) {
        // Provide more detailed error information if available
        const errorText = await response.text();
        console.error("Plant ID API detailed failure:", errorText);
        throw new Error(`Plant ID API failed: ${response.status} - ${errorText.substring(0, 100)}`);
    }

    const data = await response.json();
    console.log("Multi-identification response:", data);
    return data;
}


/* OLD CODE
import axios from 'axios';

const API_KEY = 'kqRYEikcuCyJic93sctEDG6tbUOlKv6rx66UGABAoSYp6aTPlP'
const BASE_URL = 'https://plant.id/api/v3'

export const identifyPlant = async(image) => {
    try { 
     const response = await axios.post( 
       `${BASE_URL}/identification`, 
       { 
         images: [image], 
         latitude: 49.207,   // optional: pass real coordinates 
         longitude: 16.608, 
         similar_images: true, 
       }, 
       { 
         headers: { 
           "Content-Type": "application/json", 
           "Api-Key": API_KEY, 
         }, 
       } 
     ); 
     return response.data; 
   } catch (error) { 
     console.error("Plant.id API error:", error.response?.data || error.message); 
     throw error; 
   }
}
*/
