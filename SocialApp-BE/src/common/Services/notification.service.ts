import firebaseConfig from "../../config/firebase.config.js";
import { getMessaging } from "firebase-admin/messaging";

interface IMessagePayload {
    token: string;
    data: {
        body: string;
        title: string;
    };
}

class NotificationService {

    sendToDevice({ token, data }: IMessagePayload) {
        return getMessaging().send({ token, data });
    }

    sendToMultipuleDevices(
        tokens: string[],
        data: { body: string; title: string }
    ) {
        return getMessaging().sendEachForMulticast({
            tokens,
            data
        });
    }

    sendToMultipuleSameDevice(  token: string, data: { body: string; title: string }[]) {
        const messages = data.map((d) => ({ token, data: d }));

        return getMessaging().sendEach(messages);
    }
}

export default NotificationService;