# Google setup

gmail-cli signs in through **your own** Google Cloud app, so your mail never passes through anyone else's server. You do this once, and it's most of the 10-minute setup.

1. [Create a project](https://console.cloud.google.com/projectcreate) and [enable the Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com) in it.
2. On the [OAuth consent screen](https://console.cloud.google.com/auth/overview), choose **External**, then on the Audience page press **Publish app**.
3. [Create a client](https://console.cloud.google.com/auth/clients/create): application type **Desktop app**, then **Download JSON**.
4. Install that file:

    ```sh
    gmail setup --client ~/Downloads/client_secret_….json
    ```

`gmail setup` on its own checks everything and says what's left to do.

::: warning Publish the app
Left in _Testing_, Google signs every account out after 7 days. Published without Google's verification, you see an "unverified app" warning when signing in, and the app is capped at 100 users. That's fine for your own accounts.
:::

## Contacts and calendar (optional)

To use [contacts and calendar](/commands/extras), also enable the [People API](https://console.cloud.google.com/apis/library/people.googleapis.com) and the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com) in the same project, then link with `--with contacts,calendar`.

Next: [link your accounts](/guide/accounts).
