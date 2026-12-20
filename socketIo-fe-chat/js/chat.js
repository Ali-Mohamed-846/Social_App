
const baseURL = 'http://localhost:3000'
const token = localStorage.getItem("token");

let globalProfile = {};
const headers = {
    'Content-Type': 'application/json; charset=UTF-8',
    'authorization': `Bearer ${token}`
};
const clientIo = io(baseURL, {auth: { authorization: token }})

clientIo.on("server_error", (err) => {
    console.log("custom_error:", err.message);
});

clientIo.on('connected', ({user})=>{
    globalProfile = user
})

clientIo.on("disconnected_user", data => {
    console.log({ data });
})

//images links
let avatar = './avatar/Avatar-No-Background.png'
let meImage = './avatar/Avatar-No-Background.png'
let friendImage = './avatar/Avatar-No-Background.png'


// collect messageInfo
function sendMessage(sendTo, type) {
    if (type == "ovo") {
        const data = {
            text: $("#messageBody").val(),
            targetUserId:sendTo,
        }
        clientIo.emit('send-private-message', data)
    } else if (type == "ovm") {        
        const data = {
            text: $("#messageBody").val(),
            targetGroupId: sendTo,
        }        
        clientIo.emit('send-group-message', data)
    }
}

//sendCompleted
clientIo.on('message-sent', (data) => {
    
    const { text , senderId } = data
    const div = document.createElement('div');

    div.className = 'me text-end p-2';

    if(senderId.toString()  == globalProfile._id)  div.dir = 'rtl';
    else  div.dir = 'ltr';

    const imagePath= avatar;
    div.innerHTML = `
        <img class="chatImage" src="${imagePath}" alt="" srcset="">
        <span class="mx-2">${text}</span>
    `;
    document.getElementById('messageList').appendChild(div);
    $(".noResult").hide()
    $("#messageBody").val('')

    const audio = document.getElementById("notifyTone");
    audio.currentTime = 0; // restart from beginning
    audio.play().catch(err => console.log("Audio play blocked:", err));
})

function renderMyMessage(text) {
    const div = document.createElement('div');
    div.className = 'me text-end p-2';
    div.dir = 'rtl';
    div.innerHTML = `
    <img class="chatImage" src="${meImage}" alt="" srcset="">
    <span class="mx-2">${text}</span>
    `;
    document.getElementById('messageList').appendChild(div);
}

function renderFriendMessage(text) {
    const div = document.createElement('div');
    div.className = 'myFriend p-2';
    div.dir = 'ltr';
    div.innerHTML = `
    <img class="chatImage" src="${friendImage}" alt="" srcset="">
    <span class="mx-2">${text}</span>
    `;
    document.getElementById('messageList').appendChild(div);
}

function SayHi(){
    const div = document.createElement('div');
    div.className = 'noResult text-center  p-2';
    div.dir = 'ltr';
    div.innerHTML = `
    <span class="mx-2">Say Hi to start the conversation.</span>
    `;
    document.getElementById('messageList').appendChild(div);
}


// Show Friends list  and groups list
function getUserData() {
    Promise.all([
        axios({
            method: 'get',
            url: `${baseURL}/api/users/followers`,
            headers
        }),

        axios({
            method: 'get',
            url: `${baseURL}/api/users/following`,
            headers
        })

    ]).then(function ([followersResponse, followingResponse]) {

        const followers = followersResponse.data.data;
        const following = followingResponse.data.data;

        let imagePath = avatar;

        document.getElementById("profileImage").src = imagePath;
        document.getElementById("userName").innerHTML = `${globalProfile.firstName}`;

        // IDs of people you follow
        const followingIds = new Set(
            following.map(item => item.following?._id?.toString())
        );

        // Friends: both follow each other
        const friends = followers.filter(item =>
            followingIds.has(item.follower?._id?.toString())
        );

        // Following: you follow them, but they don't follow you
        const followingOnly = following.filter(item =>
            !followers.some(f =>
                f.follower?._id?.toString() === item.following?._id?.toString()
            )
        );

        // Followers: they follow you, but you don't follow them
        const followersOnly = followers.filter(item =>
            !followingIds.has(item.follower?._id?.toString())
        );

        showUsersData(friends);
        showFollowingList(followingOnly);
        showFollowersList(followersOnly);

    }).catch(function (error) {
        console.log(error.response?.data || error);
    });
}


// Show friends list
function showUsersData(users = []) {
    let cartonna = '';

    for (let i = 0; i < users.length; i++) {
        let friend = users[i].follower;

        let imagePath = friend?.profilePicture || avatar;

        cartonna += `
        <div onclick="displayChatUser('${friend?._id}')" class="chatUser my-2">
            <img class="chatImage" src="${imagePath}" alt="">
            <span class="ps-2">${friend?.firstName} ${friend?.lastName}</span>
            <span id="${"c_" + users[i]._id}" class="ps-2 closeSpan">
                🟢
            </span>
        </div>
        `;
    }

    document.getElementById('chatUsers').innerHTML = cartonna;
}

// Show Following list
function showFollowingList(users = []) {
    let cartonna = '';

    for (let i = 0; i < users.length; i++) {
        let friend = users[i].following;

        let imagePath = friend?.profilePicture || avatar;

        cartonna += `
        <div onclick="displayChatUser('${friend?._id}')" class="chatUser my-2">
            <img class="chatImage" src="${imagePath}" alt="">
            <span class="ps-2">${friend?.firstName} ${friend?.lastName}</span>
        </div>
        `;
    }

    document.getElementById('chatFollowing').innerHTML = cartonna;
}


// Show Followers list
function showFollowersList(users = []) {
    let cartonna = '';

    for (let i = 0; i < users.length; i++) {
        let friend = users[i].follower;

        let imagePath = friend?.profilePicture || avatar;

        cartonna += `
        <div onclick="displayChatUser('${friend?._id}')" class="chatUser my-2">
            <img class="chatImage" src="${imagePath}" alt="">
            <span class="ps-2">${friend?.firstName} ${friend?.lastName}</span>
        </div>
        `;
    }

    document.getElementById('chatFollowers').innerHTML = cartonna;
}

//  Show chat conversation when sending new message
function showData(sendTo, chat) {    
    document.getElementById("sendMessage").setAttribute("onclick", `sendMessage('${sendTo}' , "ovo")`);
    document.getElementById('messageList').innerHTML = ''
    if (chat?.length) {
        $(".noResult").hide()
        for (const message of chat) {

            if (message.senderId.toString() == globalProfile._id.toString()) {
                renderMyMessage(message.text, meImage)
            } else {
                renderFriendMessage(message.text, friendImage)
            }
        }
    } else {
        SayHi()
    }
    $(`#c_${sendTo}`).hide();
}

// get chat conversation between 2 users and pass it to ShowData fun
function displayChatUser(userId) {
    clientIo.emit('get-chat-history',userId )
    clientIo.on('chat-history', (chat)=>{
        if(chat.length) showData(userId, chat)
        else showData(userId, 0)
    })
}

//=========================================== GROUPS ====================================//
// Show groups list
function showGroupList(groups = []) {    
    let cartonna = ``
    for (let i = 0; i < groups.length; i++) {
        let imagePath = avatar;
        cartonna += `
        <div onclick="displayGroupChat('${groups[i]._id}')" class="chatUser my-2">
        <img class="chatImage" src="${imagePath}" alt="" srcset="">
        <span class="ps-2">${groups[i].name}</span>
           <span id="${"g_" + groups[i]._id}" class="ps-2 closeSpan">
        </span>
        </div>
        `
    }
    document.getElementById('chatGroups').innerHTML = cartonna;
}

// Show  group chat conversation history
function showGroupData(sendTo, chat) {    
    document.getElementById("sendMessage").setAttribute("onclick", `sendMessage('${sendTo}' , "ovm")`);

    document.getElementById('messageList').innerHTML = ''
    if (chat?.length) {
        $(".noResult").hide()
        for (const message of chat) {
            if (message.senderId.toString() == globalProfile._id.toString()) {
                renderMyMessage(message.text, meImage)
            } else {
                renderFriendMessage(message.text, friendImage)
            }
        }
    } else {
        SayHi()
    }
    $(`#g_${sendTo}`).hide();
}

// get group chat conversation between 2 users and pass it to ShowData fun
function displayGroupChat(groupId) {
    clientIo.emit("get-group-chat", groupId)
    clientIo.on("group-chat-history", (chat)=>{
        if(chat?.length){
            showGroupData(groupId, chat)
        }else{
            showGroupData(groupId, 0)
        }
    })
}

getUserData()




