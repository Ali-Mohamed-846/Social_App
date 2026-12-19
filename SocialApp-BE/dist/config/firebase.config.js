import { initializeApp, cert } from "firebase-admin/app";
import * as admin from "firebase-admin";
import serviceAccount from "../../serviceAccount.json" with { type: "json" };
admin.initializeApp({
    credential: cert(serviceAccount)
});
export default admin;
