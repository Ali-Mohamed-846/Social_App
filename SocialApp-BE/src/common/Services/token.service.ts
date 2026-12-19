import jwt, { type JwtPayload } from "jsonwebtoken"
import { BadRequestException, NotFoundException, UNauthorizedException } from "./../Utils/Errors/exception.error.js"
import type { IDecodeTokenPayload, IGenerateTokenPayload, ISignaturePayload, ISignatures, ITokenPayload, IUser, IVerifyTokenPayload, IVerifyTokenResponse } from "../Types/interfaces.types.js"
import envConfig from "../../config/env.config.js"
import { roleEnum, tokenTypeEnum } from "../Types/enum.js"
import UserRepository from "../../DB/Repositories/user.repository.js"
import RedisService from "./redis.services.js"


class TokenService{
  private userRepo = new UserRepository()
  private redisServices = new RedisService()
  
  generateToken = ({payload, secret, options}:IGenerateTokenPayload):string => {
      return jwt.sign(payload, secret, options)
  }
  verifyToken = ({token, secret ,options}:IVerifyTokenPayload):IVerifyTokenResponse => {
      return jwt.verify(token, secret,options)
  }
  
  decodeToken = async ({token, tokentype}:IDecodeTokenPayload) => {
      const data= jwt.decode(token)
      const role = (data as {role:string})?.role
      if (!role) {
          throw new BadRequestException('Role not found in token', null, 'MISSING_ROLE')
      }
  
    const signature:string =this.getSignuatureByRoleAndType({role ,tokentype  }) as string
  
     
    const decodedData =this.verifyToken({token, secret:signature})
    if (
    typeof decodedData === "string" ||
    !("exp" in decodedData) ||
    !("jti" in decodedData) ||
    typeof decodedData.jti !== "string"
) {
    throw new BadRequestException("Invalid token payload", null, "INVALID_TOKEN");
}
    const _id = (decodedData as IUser)?._id
  if(!_id)   throw new BadRequestException('Invalid token payload', null, 'MISSING_ID')
      
  const isTokenBlackListed = await this.redisServices.get(`bl_${tokentype}_${(decodedData as JwtPayload).jti}`);
  
  if (isTokenBlackListed) {
    throw new UNauthorizedException( 'This token is revoked try to re-login', null, 'UNAUTHORIZED' );
  }
  
  
      const user = await this.userRepo.findDocumentById(_id)
      if (!user) {
          throw new NotFoundException("no user found")
      }
  
      return{user , tokenData:decodedData as ITokenPayload}
  }
   detectRoleSecrets = (role:string):ISignatures=>{
      let signatures;
      if(role === roleEnum.USER){
  signatures = envConfig.jwt.user
      }else if(role === roleEnum.ADMIN || role === roleEnum.SUPER_ADMIN){
  signatures = envConfig.jwt.admin
      }else
      {
        throw new BadRequestException("Invalid role" , null , "INVALID_ROLE")  
      }
      return signatures
  }
  
  
  
  
  
   getSignuatureByRoleAndType= ({role ,tokentype}:ISignaturePayload)=>{
      const roleSignatures =this.detectRoleSecrets(role)
      let signature
  
      switch (tokentype) {
          case tokenTypeEnum.ACCESS_TOKEN:
              signature = roleSignatures.access_token_secret
              break
          case tokenTypeEnum.REFRESH_TOKEN:
              signature =roleSignatures.refresh_token_secret
              break
          default:
              throw new BadRequestException('Invalid token type', null, 'INVALID_TOKEN_TYPE')
      }
  return signature
    }  
}
export default  TokenService