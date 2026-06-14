
let toastTimer;

function showToast(message, isError = false){

    const toast = document.getElementById("toast");
    const toastMsg = document.getElementById("toastMsg");
    const dot = toast.querySelector(".toast-dot");


    toastMsg.innerText = message;


    if (dot) {
        dot.style.background = isError ? "var(--danger)" : "var(--mint)";
        dot.style.boxShadow = isError ? "0 0 8px var(--danger)" : "0 0 8px var(--mint)";
    }


    toast.classList.add("show");



    clearTimeout(toastTimer);

    toastTimer = setTimeout(()=>{

        toast.classList.remove("show");

    },3000);


}


document.addEventListener(
    "DOMContentLoaded",
    loadAdminProfile
);



let currentAdminID = null;




async function loadAdminProfile() {




    const { data: { user }, error } =
        await supabaseClient.auth.getUser();



    if (error) {

        console.log(error);
        return;

    }



    if (!user) {


        window.location.href = "../index.html";

        return;

    }



    const { data, error: dbError } =

        await supabaseClient

            .from("admins")

            .select("*")

            .eq("email", user.email)

            .single();





    if (dbError) {

        console.log("DATABASE ERROR.");

        return;

    }






    currentAdminID = data.id;





    // LEFT SIDE


    document.getElementById("sidebarName").innerText =

        data.first_name + " " + data.last_name;



    document.getElementById("sidebarEmail").innerText =

        data.email;



    document.getElementById("sidebarPhone").innerText =

        data.phone;



    document.getElementById("sidebarLocation").innerText =

        data.location;



    document.getElementById("sidebarCreated").innerText =

        new Date(data.created_at)
            .toLocaleDateString();
    document.getElementById("avatarDisplay").innerText =

        data.first_name[0] + data.last_name[0];

    // RIGHT SIDE
    document.getElementById("firstName").value =

        data.first_name;



    document.getElementById("lastName").value =

        data.last_name;



    document.getElementById("email").value =

        data.email;



    document.getElementById("phone").value =

        data.phone;



    document.getElementById("location").value =

        data.location;




    // MESSENGER


    document.getElementById("myMessengerLink").value =

        data.messenger;



    document.getElementById("messengerPreviewBtn").href =

        data.messenger;



}









async function savePersonalInfo(){


    // Get current logged user
    const { data:{user}, error:userError } = 
    await supabaseClient.auth.getUser();


    if(userError || !user){

        showToast("User session expired");
        return;

    }



    const updateData = {


        first_name:
        document.getElementById("firstName").value,


        last_name:
        document.getElementById("lastName").value,


        email:
        document.getElementById("email").value,


        phone:
        document.getElementById("phone").value,


        location:
        document.getElementById("location").value,


        messenger:
        document.getElementById("myMessengerLink").value


    };





    const {data,error}=await supabaseClient


    .from("admins")


    .update(updateData)


    .eq("email", user.email)


    .select();



    if(error){


        showToast("Error updating profile.");


        return;


    }





    if(!data || data.length === 0){


        showToast("No row updated.");

        return;


    }





    showToast("Profile updated successfully");



    loadAdminProfile();


}






function resetPersonalInfo() {

    loadAdminProfile();

}




async function savePassword(){


    const cur = document.getElementById("currentPwd").value;
    const nw  = document.getElementById("newPwd").value;
    const cf  = document.getElementById("confirmPwd").value;


    // Validation
    if(!cur){
        showToast("Please enter your current password.", true);
        return;
    }

    if(nw.length < 8){
        showToast("New password must be at least 8 characters.", true);
        return;
    }

    if(nw !== cf){
        showToast("Passwords do not match.", true);
        return;
    }

    if(nw === cur){
        showToast("New password must be different from the current one.", true);
        return;
    }


    // Make sure we have a logged-in user
    const { data:{ user }, error:userError } =
        await supabaseClient.auth.getUser();

    if(userError || !user){
        showToast("User session expired. Please log in again.", true);
        return;
    }


    // Verify the current password by re-authenticating
    const { error:signInError } =
        await supabaseClient.auth.signInWithPassword({
            email: user.email,
            password: cur
        });

    if(signInError){
        showToast("Current password is incorrect.", true);
        return;
    }


    // Update to the new password
    const { error:updateError } =
        await supabaseClient.auth.updateUser({
            password: nw
        });

    if(updateError){
        showToast("Error updating password: " + updateError.message, true);
        return;
    }


    clearPasswords();
    showToast("Password updated successfully!");

}