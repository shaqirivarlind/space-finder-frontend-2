import {AuthService} from './AuthService.ts'
import {S3Client, PutObjectCommand} from '@aws-sdk/client-s3'
import {DataStack, ApiStack} from '../../../space-finder/output.json'
import type {SpaceEntry} from '../components/model/model.ts'

const spaceUrl = ApiStack.SpaceApiEndpointDA7E4050 + "spaces"

export class DataService {

  private authService: AuthService;
  private s3Client: S3Client | undefined;
  private awsRegion = "eu-central-1";

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  public reserveSpace(spaceId: string) {
    return '123'
  }

  public async getSpaces(): Promise<SpaceEntry[]> {
    const getSpacesResult = await fetch(spaceUrl, {
      method: 'GET',
      headers: {
        'Authorization': this.authService.jwtToken!
      },
    })

    const getSpacesResultJson = await getSpacesResult.json();
    return getSpacesResultJson;
  }

  public async createSpace(name: string, location: string, photo?: File): Promise<string> {
    // const credentials = await this.authService.getTemporaryCredentials();
    // console.log(this.authService, await this.authService.getTemporaryCredentials(), credentials)

    const space = {} as any
    space.name = name;
    space.location = location;

    if (photo) {
      const uploadUrl = await this.uploadPublicFile(photo);
      space.photo = uploadUrl;
    }

    const postResult = await fetch(spaceUrl, {
      method: 'POST',
      headers: {
        'Authorization': this.authService.jwtToken!
      },
      body: JSON.stringify(space)
    })
    const postResultJson = await postResult.json();

    return postResultJson.id
  }

  private async uploadPublicFile(file: File) {
    const credentials = await this.authService.getTemporaryCredentials();
    if (!this.s3Client) {
      this.s3Client = new S3Client({
        credentials: credentials as any,
        region: this.awsRegion
      });
    }

    const arrayBuffer = await file.arrayBuffer();

    const command = new PutObjectCommand({
      Bucket: DataStack.SpaceFinderPhotoBucketName,
      Key: file.name,
      ACL: 'public-read',
      Body: arrayBuffer
    });
    await this.s3Client.send(command);
    return `https://${command.input.Bucket}.s3.${this.awsRegion}/.amazonaws.com/${command.input.Key}`
  }

  public isAuthorized(): boolean {
    return this.authService.isAuthorized();
  }
}