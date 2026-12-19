import firebaseConfig from "../../config/firebase.config.js";
import { getMessaging } from "firebase-admin/messaging";
class NotificationService {
    sendToDevice({ token, data }) {
        return getMessaging().send({ token, data });
    }
    sendToMultipuleDevices(tokens, data) {
        return getMessaging().sendEachForMulticast({
            tokens,
            data
        });
    }
    sendToMultipuleSameDevice(token, data) {
        const messages = data.map((d) => ({ token, data: d }));
        return getMessaging().sendEach(messages);
    }
}
export default NotificationService;
