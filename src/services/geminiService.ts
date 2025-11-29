import { GoogleGenAI } from "@google/genai";

// No Vite, usamos import.meta.env para acessar variáveis de ambiente
const API_KEY = import.meta.env.VITE_API_KEY;

if (!API_KEY) {
  console.warn("VITE_API_KEY environment variable not set. Gemini features will be disabled.");
}

// Initialize Gemini Client
// @ts-ignore
const ai = new GoogleGenAI({ apiKey: API_KEY || '' });

export const generateInvitationText = async (eventName: string, eventDate: string): Promise<string> => {
   if (!API_KEY) {
    return "O recurso de IA está desativado. Verifique o arquivo .env e certifique-se de ter definido VITE_API_KEY.";
  }
  
  try {
    const prompt = `Gere um texto de convite curto, amigável e animado em português para uma festa. O nome do evento é "${eventName}" e acontecerá em ${new Date(eventDate).toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}. O texto deve ser convidativo e terminar com uma frase do tipo 'Espero você lá!'. Não inclua placeholders como '[Seu Nome]' ou '[Endereço]'.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "";
  } catch (error) {
    console.error("Error generating invitation text:", error);
    return "Desculpe, não foi possível gerar o texto do convite. Por favor, tente novamente.";
  }
};

export const searchLocations = async (query: string, userLocation?: {latitude: number, longitude: number}) => {
    if (!API_KEY) throw new Error("API Key missing");
    
    const model = 'gemini-2.5-flash';
    const config: any = {
        tools: [{googleMaps: {}}],
    };
    
    if (userLocation) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude
                }
            }
        }
    }

    try {
        const response = await ai.models.generateContent({
            model,
            contents: query,
            config
        });
        
        return response;
    } catch (error) {
        console.error("Error searching locations:", error);
        throw error;
    }
};

export const chatWithAi = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
    if (!API_KEY) throw new Error("API Key missing");

    try {
        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            history: history,
        });

        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (error) {
        console.error("Error in chat:", error);
        throw error;
    }
}